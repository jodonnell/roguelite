import { describe, expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import type { Foe } from "@/src/sim/foes/foe"
import {
  DEAF_STEPS,
  isListening,
  isOpen,
  LISTENS,
  PHASES,
  WAKE_STEPS,
} from "@/src/sim/foes/insomniarch"
import { ATTACKS, CONE } from "@/src/sim/foes/insomniarchAttacks"
import { earOf, setVigil, vigilOf } from "@/src/sim/foes/insomniarchEars"
import {
  ALARM_REACH,
  sheepIn,
  TICKS,
  throwAlarm,
} from "@/src/sim/foes/insomniarchNight"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { heroes, type HeroName } from "@/src/sim/heroes"
import { NO_INPUT, type Input } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { atBoss } from "../play"

const him = (run: Run): Foe => {
  const foe = run.rooms[run.at].foes.find(({ kind }) => kind === "insomniarch")
  if (!foe) throw new Error("He isn't there")
  return foe
}
const step = (run: Run, keys: Partial<Input> = {}) =>
  stepRun(run, { ...NO_INPUT, ...keys })
/** Goes on until it is so, and the hero lives through all of it. */
const until = (run: Run, isSo: () => boolean, keys: Partial<Input> = {}) => {
  for (let i = 0; i < 3000; i += 1) {
    if (isSo()) return
    run.hero.health = run.stats.health
    step(run, keys)
  }
  throw new Error("It never was so")
}
const meet = (hero: HeroName = "bellguard", seed = 1): Run => {
  const run = atBoss("wakingRoom", { seed, stats: heroes[hero].stats })
  enterRoom(run, run.at, 0)
  run.hero.health = run.stats.health
  return run
}
const floor = (run: Run) => him(run).y
/** He is awake, and the hero stands so far from him, on the floor. */
const awake = (away = 6 * CELL, hero?: HeroName): Run => {
  const run = meet(hero)
  step(run)
  until(run, () => him(run).attack !== "wake")
  place(run, him(run).x - away)
  return run
}
const place = (run: Run, x: number) =>
  Object.assign(run.hero, {
    x,
    y: floor(run),
    vx: 0,
    vy: 0,
    move: "free",
    isGrounded: true,
  })
const inPhase = (run: Run, phase: number) => {
  const foe = him(run)
  foe.health = PHASES[phase].from * kindOf("insomniarch").health - 1
  until(run, () => foe.cracks === phase && foe.attack !== "crack")
  return foe
}
const begin = (run: Run, attack: string) => {
  const foe = him(run)
  Object.assign(foe, { attack, mood: "windup", moodSteps: 0 })
  setVigil(foe, { heard: null, cone: null, sent: 0 })
  foe.aimX = run.hero.x
  return foe
}
const isHurt = (run: Run) => run.hero.health < run.stats.health
/** Whether the hero is hurt before this is over. */
const isHurtUntil = (
  run: Run,
  isSo: () => boolean,
  keys: Partial<Input> = {},
) => {
  run.hero.health = run.stats.health
  for (let i = 0; i < 1500 && !isSo(); i += 1) {
    step(run, keys)
    if (isHurt(run)) return true
  }
  return false
}
const listening = (run: Run) => {
  until(run, () => isListening(him(run)) && vigilOf(him(run)).at > 0)
  return him(run)
}

describe("the Insomniarch", () => {
  it("lets whoever comes in get there first", () => {
    const run = meet()
    for (let i = 0; i < WAKE_STEPS - 2; i += 1) step(run)
    expect(him(run).attack).toBe("wake")
  })

  it("strikes where it was loud, and not where the hero is by then", () => {
    const run = awake()
    step(run, { jump: true })
    const loud = run.hero.x
    until(run, () => him(run).mood === "windup")
    place(run, loud - 5 * CELL)
    expect(isHurtUntil(run, () => him(run).mood === "rest")).toBe(false)
    expect(Math.abs(him(run).aimX - loud)).toBeLessThan(CELL)
  })

  it("hits who stays where it was loud", () => {
    const run = awake()
    step(run, { jump: true })
    until(run, () => him(run).mood === "windup")
    expect(isHurtUntil(run, () => him(run).mood === "rest")).toBe(true)
  })

  it("is led somewhere else by a new noise while he still winds up", () => {
    const run = awake()
    const foe = begin(run, "snuff")
    const to = run.hero.x - 3 * CELL
    place(run, to)
    step(run, { jump: true })
    until(run, () => foe.mood === "strike")
    expect(Math.abs(foe.aimX - to)).toBeLessThan(CELL)
  })

  it("comes to listen if it is quiet, with his ear right at the hero", () => {
    const run = awake()
    const foe = listening(run)
    expect(Math.abs(earOf(foe).x - run.hero.x)).toBeLessThan(CELL)
  })

  it("believes that there is nobody, if the hero holds still for long enough", () => {
    const run = awake()
    const foe = listening(run)
    let steps = 0
    until(run, () => {
      steps += 1
      return foe.attack === "shrug"
    })
    expect(steps).toBeGreaterThan(LISTENS * 0.8)
  })

  it("sweeps the floor to make sure, if he has heard nobody", () => {
    const run = awake()
    until(run, () => him(run).attack === "shrug")
    until(run, () => him(run).attack !== "shrug")
    expect(him(run).attack).toBe("crook")
  })

  it("is deaf for a while after a blow into his ear, and is hurt most then", () => {
    for (const hero of Object.keys(heroes) as HeroName[]) {
      const run = awake(6 * CELL, hero)
      const foe = listening(run)
      const { softness } = kindOf("insomniarch")
      const before = softness?.(foe) ?? 1
      run.hero.facing = run.hero.x < foe.x ? 1 : -1
      hurtFoe(run, foe, 10, run.hero.facing, { kind: "swing" })
      expect(isOpen(foe), hero).toBe(true)
      expect(softness?.(foe), hero).toBeGreaterThan(before)
      let steps = 0
      until(run, () => {
        steps += 1
        return !isOpen(foe)
      })
      expect(steps).toBeGreaterThan(DEAF_STEPS * 0.9)
    }
  })

  it("is warned by who walks about before his ear", () => {
    const run = awake()
    const foe = listening(run)
    const way = run.hero.x < foe.x ? "left" : "right"
    until(run, () => foe.mood === "windup", { [way]: true })
    expect(foe.attack).toBe("snuff")
  })

  it("doesn't feel much from afar", () => {
    const run = awake()
    const foe = him(run)
    const { softness } = kindOf("insomniarch")
    place(run, foe.x - 2 * CELL)
    step(run)
    const near = softness?.(foe) ?? 1
    place(run, foe.x - 10 * CELL)
    step(run)
    expect(softness?.(foe)).toBeLessThan(near)
  })

  it("is heard and seen before each of his attacks", () => {
    for (const [name, { windupSteps }] of Object.entries(ATTACKS)) {
      const run = awake()
      const foe = inPhase(run, 2)
      place(run, foe.x - 4 * CELL)
      begin(run, name)
      let steps = 0
      const isMet = isHurtUntil(run, () => {
        steps += 1
        return foe.mood !== "windup"
      })
      expect(isMet, name).toBe(false)
      expect(steps, name).toBeGreaterThan(windupSteps * 0.7)
    }
  })

  it("reaches along the floor with his crook, and not over it", () => {
    const run = awake()
    const foe = begin(run, "crook")
    place(run, foe.x - 3 * CELL)
    foe.aimX = run.hero.x
    until(run, () => foe.mood === "strike")
    expect(isHurtUntil(run, () => foe.mood === "rest")).toBe(true)
    const again = awake()
    begin(again, "crook")
    until(again, () => him(again).mood === "strike")
    Object.assign(again.hero, { y: floor(again) - 2.5 * CELL, vy: -4 })
    for (let i = 0; i < 20; i += 1) {
      Object.assign(again.hero, { y: floor(again) - 2.5 * CELL, vy: 0 })
      again.hero.health = again.stats.health
      step(again)
      expect(isHurt(again)).toBe(false)
    }
  })

  it("counts sheep that leap over who holds still, and then he dozes", () => {
    const run = awake()
    const foe = inPhase(run, 1)
    place(run, foe.x - 5 * CELL)
    begin(run, "sheep")
    expect(isHurtUntil(run, () => foe.attack === "doze")).toBe(false)
    expect(isOpen(foe)).toBe(true)
  })

  it("drops a clock among the last sheep, so that one has to step aside between two", () => {
    const run = awake()
    const foe = inPhase(run, 2)
    place(run, foe.x - 5 * CELL)
    begin(run, "sheep")
    expect(isHurtUntil(run, () => foe.attack === "doze")).toBe(true)
    const again = awake()
    const king = inPhase(again, 2)
    place(again, king.x - 5 * CELL)
    begin(again, "sheep")
    const clock = () => again.shots.find(({ look }) => look === "alarm")
    until(again, () => !!clock()?.isDown)
    // Once a sheep has gone by, there is time to walk out of reach, after it.
    const isBy = () =>
      sheepIn(again).every(({ x }) => {
        const ahead = again.hero.x - x
        return ahead > 2 * CELL || ahead < -4 * CELL
      })
    until(again, isBy)
    const from = again.hero.x
    const walks = () => from - again.hero.x > ALARM_REACH + CELL / 2
    expect(isHurtUntil(again, walks, { left: true })).toBe(false)
    // A board may creak on the way, and then he loses count.
    expect(isHurtUntil(again, () => king.mood !== "strike")).toBe(false)
  })

  it("sends sheep that run down who walks", () => {
    const run = awake()
    const foe = inPhase(run, 1)
    place(run, foe.x - 3 * CELL)
    begin(run, "sheep")
    until(run, () => run.shots.length > 0)
    const way = run.shots[0].vx < 0 ? "right" : "left"
    expect(isHurtUntil(run, () => foe.attack === "doze", { [way]: true })).toBe(
      true,
    )
  })

  it("loses count if it is loud", () => {
    const run = awake()
    const foe = inPhase(run, 1)
    begin(run, "sheep")
    until(run, () => vigilOf(foe).sent === 1)
    step(run, { attack: true })
    until(run, () => foe.mood !== "strike")
    expect(isOpen(foe)).toBe(false)
  })

  it("hears nobody over his own alarm clock", () => {
    const run = awake()
    const foe = inPhase(run, 2)
    // He isn't at his sheep, as he minds no clock then.
    Object.assign(foe, { attack: "", mood: "idle", turns: 1 })
    const x = foe.x + 6 * CELL
    throwAlarm(run, { x: foe.x, y: foe.y - 190 }, { x, y: foe.y })
    place(run, foe.x - 5 * CELL)
    until(run, () => run.shots.some(({ isEcho }) => isEcho))
    step(run, { attack: true })
    until(run, () => vigilOf(foe).heard !== null || foe.mood === "windup")
    const heard = vigilOf(foe).heard ?? foe.aimX
    expect(Math.abs(heard - x)).toBeLessThan(CELL)
  })

  it("gets his own alarm clock back into his ear", () => {
    const run = awake()
    const foe = inPhase(run, 2)
    place(run, foe.x - 5 * CELL)
    throwAlarm(
      run,
      { x: foe.x, y: foe.y - 190 },
      { x: run.hero.x + CELL, y: foe.y },
    )
    until(run, () => run.shots.some(({ isDown }) => isDown))
    place(run, run.shots[0].x - CELL)
    run.hero.facing = 1
    until(run, () => run.shots[0]?.isFriendly ?? false, { attack: true })
    until(run, () => run.shots.length === 0)
    expect(foe.attack).toBe("deaf")
  })

  it("has clocks that tick before they hurt", () => {
    const run = awake()
    const foe = him(run)
    place(run, foe.x - 5 * CELL)
    throwAlarm(run, { x: foe.x, y: foe.y - 190 }, { x: run.hero.x, y: foe.y })
    until(run, () => run.shots.some(({ isDown }) => isDown))
    let steps = 0
    isHurtUntil(run, () => {
      steps += 1
      return run.shots.length === 0
    })
    expect(steps).toBeGreaterThan(TICKS * 0.9)
  })

  it("puts his snuffer over nobody twice as wide as it is", () => {
    const run = awake()
    const foe = begin(run, "snuff")
    place(run, foe.x - 4 * CELL)
    until(run, () => foe.mood === "strike")
    place(run, foe.aimX + CONE.half * 2)
    expect(isHurtUntil(run, () => foe.mood === "rest")).toBe(false)
  })

  it("hears a board creak under who walks over it", () => {
    const run = awake()
    const foe = him(run)
    foe.x += 4 * CELL
    place(run, 7.5 * CELL)
    foe.attack = ""
    setVigil(foe, { heard: null })
    let isHeard = false
    for (let i = 0; i < 120 && !isHeard; i += 1) {
      step(run, { right: true })
      isHeard = run.events.some(
        (event) => event.type === "furniture" && event.what === "creaks",
      )
    }
    expect(isHeard).toBe(true)
    const heard = vigilOf(foe).heard ?? foe.aimX
    expect(Math.abs(heard - run.hero.x)).toBeLessThan(CELL)
  })
})
