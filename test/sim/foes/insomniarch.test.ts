import { describe, expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import type { Foe } from "@/src/sim/foes/foe"
import {
  isOpen,
  PHASES,
  SHEEP_TO_SLEEP,
  WAKE_STEPS,
} from "@/src/sim/foes/insomniarch"
import { ATTACKS, CONE, isFlat } from "@/src/sim/foes/insomniarchAttacks"
import { isOpen as liesOpen } from "@/src/sim/foes/opening"
import { setVigil, vigilOf } from "@/src/sim/foes/insomniarchEars"
import { sendSheep, throwAlarm } from "@/src/sim/foes/insomniarchNight"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { heroes, type HeroName } from "@/src/sim/heroes"
import { NO_INPUT, type Input } from "@/src/sim/input"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { boxesOf, kindOf } from "@/src/sim/stepFoes"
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
  const heir = { name: "Wren", hero, quirk: "storyteller" } as const
  const run = atBoss("wakingRoom", { seed, heir, stats: heroes[hero].stats })
  enterRoom(run, run.at, 0)
  run.hero.health = run.stats.health
  return run
}
const floor = (run: Run) => him(run).y
/** He is awake, and the hero stands so far from him, on the floor. */
const awake = (away = 6 * CELL, hero?: HeroName): Run => {
  const run = meet(hero)
  step(run)
  until(run, () => him(run).attack !== "wake" && him(run).safeSteps === 0)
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
  setVigil(foe, { cone: null, sent: 0, row: [] })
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
const names = Object.keys(heroes) as HeroName[]
/** A sheep comes at the hero, who strikes it. */
const strikeSheep = (run: Run) => {
  const foe = him(run)
  const way = run.hero.x < foe.x ? -1 : 1
  run.shots = []
  place(run, foe.x + way * 5 * CELL)
  run.hero.facing = way === 1 ? -1 : 1
  sendSheep(run, run.hero.x - way * 2.5 * CELL, foe.y, way)
  const isNear = () =>
    Math.abs(run.shots[0].x - run.hero.x) < run.stats.reach + CELL / 2
  for (let i = 0; i < 90 && run.shots.length > 0; i += 1) {
    const isOnItsWay = !run.shots[0].isFriendly
    step(run, { attack: isOnItsWay && isNear() && run.step % 8 === 0 })
  }
}

describe("the Insomniarch", () => {
  it("lets whoever comes in get there first", () => {
    const run = meet()
    for (let i = 0; i < WAKE_STEPS - 2; i += 1) step(run)
    expect(him(run).attack).toBe("wake")
  })

  it("counts the sheep that come back to him, and is asleep at the third", () => {
    const run = awake()
    const foe = him(run)
    for (let sheep = 1; sheep < SHEEP_TO_SLEEP; sheep += 1) {
      hurtFoe(run, foe, 1, 1, { kind: "shot", look: "sheep" })
      expect(vigilOf(foe).counted).toBe(sheep)
      expect(isOpen(foe)).toBe(false)
    }
    hurtFoe(run, foe, 1, 1, { kind: "shot", look: "sheep" })
    expect(foe.attack).toBe("doze")
    expect(liesOpen(foe, run)).toBe(true)
    expect(kindOf("insomniarch").softness?.(foe)).toBeGreaterThan(1)
    // And then he begins to count anew.
    expect(vigilOf(foe).counted).toBe(0)
    until(run, () => !isOpen(foe))
  })

  it("has sheep that every hero can strike back", () => {
    for (const hero of names) {
      const run = awake(5 * CELL, hero)
      for (let i = 0; i < 6 && vigilOf(him(run)).counted === 0; i += 1) {
        run.hero.health = run.stats.health
        strikeSheep(run)
      }
      expect(vigilOf(him(run)).counted, hero).toBeGreaterThan(0)
    }
  })

  it("sends sheep that run down who stays there", () => {
    const run = awake()
    const foe = begin(run, "sheep")
    expect(
      isHurtUntil(run, () => foe.mood === "rest" && run.shots.length === 0),
    ).toBe(true)
  })

  it("yawns next to the hero after what he has done", () => {
    const run = awake()
    const foe = begin(run, "snuff")
    until(run, () => foe.attack === "tired")
    expect(Math.abs(foe.x - run.hero.x)).toBeLessThan(7 * CELL)
    expect(isHurtUntil(run, () => foe.mood !== "rest")).toBe(false)
  })

  it("strikes at who stays on one spot and hits him as he yawns", () => {
    const yawnsFor = (isMoving: boolean) => {
      const run = awake()
      const foe = begin(run, "crook")
      until(run, () => foe.attack === "tired")
      let steps = 0
      until(run, () => {
        place(run, foe.x + (isMoving && steps % 24 < 12 ? 2 : -2) * CELL)
        if (steps % 12 === 0)
          hurtFoe(run, foe, 1, 1, { kind: "swing", isLight: true })
        steps += 1
        return foe.attack !== "tired"
      })
      return { steps, next: foe.mood }
    }
    expect(yawnsFor(false).next).toBe("windup")
    expect(yawnsFor(false).steps).toBeLessThan(yawnsFor(true).steps)
  })

  it("does not reel from blows alone, however many they are", () => {
    const run = awake()
    const foe = him(run)
    for (let i = 0; i < 100; i += 1) {
      foe.health = kindOf("insomniarch").health
      hurtFoe(run, foe, 30, 1, { kind: "swing" })
      for (let j = 0; j < 12; j += 1) step(run)
      expect(isOpen(foe)).toBe(false)
    }
  })

  it("never does the same twice in a row", () => {
    const run = awake()
    const foe = inPhase(run, 2)
    const did: string[] = []
    let wasUp = false
    until(run, () => {
      const isUp = foe.mood === "windup"
      if (isUp && !wasUp) did.push(foe.attack)
      wasUp = isUp
      return did.length > 12
    })
    for (const [i, attack] of did.slice(1).entries())
      expect(attack).not.toBe(did[i])
  })

  it("warns as long when he is hurt as when he isn't", () => {
    const warned = [0, 1, 2].map((cracks) => {
      const run = awake()
      const foe = him(run)
      until(run, () => foe.mood === "idle")
      Object.assign(foe, { cracks, attack: "snuff", mood: "windup" })
      foe.moodSteps = 0
      const { step: from } = run
      until(run, () => foe.mood === "strike")
      return run.step - from
    })
    expect(new Set(warned).size).toBe(1)
  })

  it("can be hit on his head, also when he has leant far over", () => {
    const run = awake(3 * CELL)
    const foe = him(run)
    until(run, () => foe.attack === "crook" && foe.mood === "strike")
    until(run, () => foe.mood === "rest")
    const ahead = boxesOf(foe).some(
      ({ left, right }) =>
        Math.max((right - foe.x) * foe.facing, (left - foe.x) * foe.facing) >
        foe.width,
    )
    expect(ahead).toBe(true)
  })

  it("is heard and seen before each of his attacks", () => {
    for (const [name, { windupSteps }] of Object.entries(ATTACKS)) {
      const run = awake()
      const foe = inPhase(run, 2)
      run.shots = []
      place(run, foe.x - 4 * CELL)
      begin(run, name)
      let steps = 0
      const isMet = isHurtUntil(run, () => {
        steps += 1
        return foe.mood !== "windup"
      })
      expect(isMet, name).toBe(false)
      expect(steps, name).toBeGreaterThan(windupSteps * 0.7)
      expect(steps / STEPS_PER_SECOND, name).toBeGreaterThan(0.7)
    }
  })

  it("reaches along the floor with his crook, and not over it", () => {
    const run = awake()
    const foe = begin(run, "crook")
    place(run, foe.x - 3 * CELL)
    until(run, () => foe.mood === "strike")
    expect(isHurtUntil(run, () => foe.mood === "rest")).toBe(true)
    const again = awake()
    begin(again, "crook")
    until(again, () => him(again).mood === "strike")
    for (let i = 0; i < 20; i += 1) {
      Object.assign(again.hero, { y: floor(again) - 2.5 * CELL, vy: 0 })
      again.hero.health = again.stats.health
      step(again)
      expect(isHurt(again)).toBe(false)
    }
  })

  it("puts his snuffer over nobody twice as wide as it is", () => {
    const run = awake()
    const foe = begin(run, "snuff")
    until(run, () => foe.mood === "strike")
    place(run, foe.aimX + CONE.half * 2)
    expect(isHurtUntil(run, () => foe.mood === "rest")).toBe(false)
  })

  it("brings his snuffer down right before him on who hops about on him", () => {
    const isMet = (away: number) => {
      const run = awake()
      const foe = him(run)
      const hop = (x: number) => {
        place(run, x)
        run.hero.y -= 2.5 * CELL
      }
      until(run, () => {
        hop(foe.x)
        return foe.mood === "windup" && foe.attack === "snuff"
      })
      until(run, () => {
        hop(foe.x)
        return foe.mood === "strike"
      })
      run.hero.safeSteps = 0
      return isHurtUntil(run, () => {
        hop(foe.x - away)
        return foe.mood === "rest"
      })
    }
    expect(isMet(0)).toBe(true)
    expect(isMet(CONE.half * 2)).toBe(false)
  })

  it("falls on whoever is before him, and lies there", () => {
    for (const away of [1, 3, 5]) {
      const run = awake()
      const foe = begin(run, "topple")
      place(run, foe.x - away * CELL)
      expect(
        isHurtUntil(run, () => isFlat(foe)),
        `${away}`,
      ).toBe(true)
      until(run, () => isFlat(foe))
      expect(foe.height).toBeLessThan(kindOf("insomniarch").height / 2)
      until(run, () => foe.mood === "idle")
      expect(foe.height).toBe(kindOf("insomniarch").height)
    }
  })

  it("can be got behind by every hero before he falls", () => {
    for (const hero of names) {
      const run = awake(5 * CELL, hero)
      const foe = begin(run, "topple")
      place(run, foe.x - 3 * CELL)
      const before = foe.facing
      until(run, () => foe.moodSteps > ATTACKS.topple.windupSteps * 0.4)
      const isMet = isHurtUntil(run, () => isFlat(foe), { right: true })
      expect(isMet, hero).toBe(false)
      expect((run.hero.x - foe.x) * before, hero).toBeLessThan(0)
    }
  })

  it("strikes at his own alarm clock, as that is louder than the hero", () => {
    const run = awake()
    const foe = him(run)
    const x = foe.x + 4 * CELL
    throwAlarm(run, { x: foe.x, y: foe.y - 190 }, { x, y: foe.y })
    until(run, () => run.shots.some(({ isEcho }) => isEcho))
    begin(run, "snuff")
    until(run, () => foe.mood === "strike")
    expect(Math.abs(foe.aimX - x)).toBeLessThan(CELL)
    until(run, () => run.shots.length === 0)
  })

  it("gets his own alarm clock back into his ear", () => {
    const run = awake()
    const foe = him(run)
    place(run, foe.x - 5 * CELL)
    throwAlarm(
      run,
      { x: foe.x, y: foe.y - 190 },
      { x: run.hero.x + CELL, y: foe.y },
    )
    until(run, () => run.shots.some(({ isDown }) => isDown))
    until(run, () => run.hero.move === "free")
    place(run, run.shots[0].x - CELL)
    run.hero.facing = 1
    until(run, () => run.shots[0]?.isFriendly ?? false, { attack: true })
    until(run, () => run.shots.length === 0)
    expect(foe.attack).toBe("deaf")
  })

  it("has clocks that hurt as they land, and nobody after that", () => {
    const run = awake()
    const foe = him(run)
    Object.assign(foe, { attack: "doze", mood: "rest", moodSteps: 0 })
    place(run, foe.x - 5 * CELL)
    const { x } = run.hero
    throwAlarm(run, { x: foe.x, y: foe.y - 190 }, { x, y: foe.y })
    const isDown = () => run.shots.some((shot) => shot.isDown)
    let steps = 0
    until(run, () => {
      steps += 1
      return isDown()
    })
    expect(steps / STEPS_PER_SECOND).toBeGreaterThan(0.7)
    expect(isHurt(run)).toBe(true)
    place(run, x)
    run.hero.safeSteps = 0
    expect(isHurtUntil(run, () => !isDown())).toBe(false)
  })

  it("leaves nothing behind on the floor that hurts", () => {
    for (const attack of Object.keys(ATTACKS)) {
      const run = awake()
      const foe = begin(run, attack)
      until(run, () => foe.mood === "rest")
      const isOver = () =>
        run.shots.every(({ isDown, look }) => isDown || look !== "alarm")
      until(run, isOver)
      for (let i = 0; i < STEPS_PER_SECOND / 2; i += 1) step(run)
      const sheep = run.shots.filter(({ look }) => look === "sheep")
      run.shots = run.shots.filter((shot) => !sheep.includes(shot))
      Object.assign(foe, { attack: "doze", mood: "rest", moodSteps: 0 })
      run.hero.safeSteps = 0
      for (const { x } of [foe, ...run.shots]) {
        place(run, x)
        expect(
          isHurtUntil(run, () => isOpen(foe) === false),
          attack,
        ).toBe(false)
      }
    }
  })
})
