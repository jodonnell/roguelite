import { describe, expect, it } from "vitest"
import type { Foe } from "@/src/sim/foes/foe"
import { ATTACKS, FIRST_STEPS, throwsOf } from "@/src/sim/foes/bridegoneAttacks"
import { fallFlat, isDown, isTaut } from "@/src/sim/foes/bridegoneFalls"
import { PHASES } from "@/src/sim/foes/bridegone"
import {
  flightOf,
  onRoof,
  piecesOf,
  roofAt,
  runTo,
  setFlight,
} from "@/src/sim/foes/bridegoneWays"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { heroes, type HeroName } from "@/src/sim/heroes"
import { enterRoom } from "@/src/sim/doors"
import { readPicture } from "@/src/sim/rooms/template"
import { rooms } from "@/src/sim/rooms"
import { createRoom } from "@/src/sim/room"
import { NO_INPUT, type Input } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { atBoss, play } from "../play"

const HEROES = Object.keys(heroes) as HeroName[]
const him = (run: Run): Foe => {
  const foe = run.rooms[run.at].foes.find(({ kind }) => kind === "bridegone")
  if (!foe) throw new Error("He isn't there")
  return foe
}
/** The hero has just come in by the door on this side. */
const meet = (
  hero: HeroName = "bellguard",
  seed = 1,
  by: "left" | "right" = "left",
): Run => {
  const run = atBoss("longRoofs", { seed, stats: heroes[hero].stats })
  const plan = readPicture(rooms.longRoofs)
  const at = plan.doors.findIndex(({ side }) => side === by)
  const { furniture } = rooms.longRoofs
  run.rooms[run.at] = createRoom(plan, [plan.doors[at]], 0, furniture)
  enterRoom(run, run.at, at)
  run.hero.health = run.stats.health
  return run
}
/** A run in which he already flees. Nothing hurts the hero, unless a test says so. */
const chased = (hero?: HeroName, seed?: number): Run => {
  const run = meet(hero, seed)
  until(run, () => him(run).attack === "bolt")
  return run
}
const step = (run: Run, keys: Partial<Input> = {}) =>
  stepRun(run, { ...NO_INPUT, ...keys })
/** The hero stays beside him, and is never hurt. */
const follow = (run: Run) => {
  const foe = run.rooms[run.at].foes.find(({ flight }) => flight)
  if (!foe?.flight || Math.abs(foe.x - run.hero.x) < 6 * CELL) return
  const { grid } = run.rooms[run.at]
  const side = foe.x > run.hero.x ? 1 : -1
  Object.assign(run.hero, onRoof(grid, foe.x - side * 4 * CELL))
}
const until = (run: Run, isSo: () => boolean, keys: Partial<Input> = {}) => {
  for (let i = 0; i < 4000; i += 1) {
    if (isSo()) return
    run.hero.health = run.stats.health
    run.hero.safeSteps = 2
    follow(run)
    step(run, keys)
  }
  throw new Error("It never was so")
}
/** Puts the hero beside something, and has it swing that way. */
const strikeFrom = (run: Run, x: number, y: number, facing: 1 | -1) => {
  Object.assign(run.hero, { x, y, vx: 0, vy: 0, facing, move: "free" })
  play(run, { attack: true }, run.stats.windup + run.stats.active)
}
const roofIn = ({ rooms: all, at }: Run, x: number) => roofAt(all[at].grid, x)!
const farBetween = (run: Run) => Math.abs(him(run).x - run.hero.x)
const inPhase = (run: Run, phase: number) => {
  const foe = him(run)
  foe.health = PHASES[phase].from * kindOf("bridegone").health - 1
  until(run, () => foe.cracks === phase && foe.attack !== "crack")
  return foe
}
/** He does this now, whatever he had in mind. */
const has = (run: Run, attack: string, mood: "windup" | "strike") => {
  const foe = him(run)
  until(run, () => {
    if (foe.attack === attack) return foe.mood === mood
    setFlight(foe, { row: [attack], again: 0 })
    return false
  })
  return foe
}

describe("the Bridegone", () => {
  it("waits before whoever comes in, by either door", () => {
    for (const by of ["left", "right"] as const) {
      const run = meet("bellguard", 1, by)
      step(run)
      const isAhead = him(run).x > run.hero.x
      expect(isAhead, by).toBe(by === "left")
      expect(farBetween(run), by).toBeLessThan(13 * CELL)
    }
  })

  it("comes to whoever stands still, and doesn't keep away", () => {
    const run = chased()
    const { x, y } = run.hero
    let near = 0
    for (let i = 0; i < 1800; i += 1) {
      Object.assign(run.hero, { x, y, vx: 0, vy: 0, safeSteps: 2 })
      step(run)
      near += farBetween(run) < 6 * CELL ? 1 : 0
    }
    expect(near / 1800).toBeGreaterThan(0.6)
  })

  it("harms nobody as he gets ready, or runs to the next house", () => {
    const run = chased()
    const foe = him(run)
    expect(foe.attack).toBe("bolt")
    Object.assign(run.hero, { x: foe.x, y: foe.y })
    const { health } = run.hero
    while (foe.attack === "bolt") step(run)
    expect(run.hero.health).toBe(health)
  })

  it("runs at the hero, and past, and his kettles come to lie beside them", () => {
    const run = chased()
    const foe = has(run, "feet", "strike")
    const before = Math.sign(foe.x - run.hero.x)
    const { x } = run.hero
    until(run, () => foe.mood === "rest")
    expect(Math.sign(foe.x - x)).toBe(-before)
    expect(Math.abs(flightOf(foe).kettles.x - x)).toBeLessThan(2.5 * CELL)
    expect(isTaut(foe)).toBe(true)
  })

  it.each(HEROES)("can be jumped over by the %s as he does", (hero) => {
    const run = chased(hero)
    const foe = has(run, "feet", "strike")
    const { grid } = run.rooms[run.at]
    const isCleared = [0, 2, 4, 6, 8, 10].some((after) => {
      const at = structuredClone(run)
      const one = him(at)
      Object.assign(at.hero, onRoof(grid, foe.x + foe.facing * 6 * CELL))
      Object.assign(at.hero, { vx: 0, vy: 0, safeSteps: 0, isGrounded: true })
      const { health } = at.hero
      for (let i = 0; i < 90 && one.mood === "strike"; i += 1)
        step(at, { jump: i >= after })
      return at.hero.health === health
    })
    expect(isCleared).toBe(true)
  })

  it("falls flat over his kettles when they are struck as he runs", () => {
    const run = chased()
    const foe = has(run, "feet", "strike")
    until(run, () => foe.mood === "rest")
    const { x } = flightOf(foe).kettles
    strikeFrom(run, x - foe.facing * 70, foe.y, foe.facing)
    expect(foe.attack).toBe("tripped")
    until(run, () => flightOf(foe).leap === null)
    const { x: lies } = foe
    play(run, {}, 30)
    expect(foe.x).toBe(lies)
  })

  it("then carries them for a while, where no blow gets at them", () => {
    const run = chased()
    const foe = him(run)
    fallFlat(foe, run, "tripped")
    until(run, () => !isDown(foe))
    expect(flightOf(foe).isHugged).toBe(true)
    has(run, "feet", "strike")
    expect(isTaut(foe)).toBe(false)
    until(run, () => !flightOf(foe).isHugged)
  })

  it("is out of breath after each row, beside the hero, until one was there", () => {
    const run = chased()
    const foe = him(run)
    until(run, () => foe.attack === "pant")
    Object.assign(run.hero, { x: foe.x - 100, y: foe.y, vy: 0 })
    const slowest = 40
    play(run, {}, slowest)
    expect(foe.attack).toBe("pant")
    until(run, () => foe.attack !== "pant")
  })

  it("isn't felled by blows, however many", () => {
    const run = chased()
    const foe = him(run)
    until(run, () => foe.attack === "pant")
    const blow = kindOf("bridegone").health / 40
    for (let i = 0; i < 10; i += 1)
      hurtFoe(run, foe, blow, 1, { kind: "swing" })
    expect(isDown(foe)).toBe(false)
  })

  it("bows to whoever stays at his feet, and hits them", () => {
    const run = chased()
    const foe = him(run)
    until(run, () => foe.attack === "pant")
    const { health } = run.hero
    for (
      let i = 0;
      i < 300 && !(foe.attack === "bow" && foe.mood === "rest");
      i += 1
    ) {
      Object.assign(run.hero, {
        x: foe.x - 100,
        y: roofIn(run, foe.x - 100),
        vx: 0,
        vy: 0,
      })
      step(run)
    }
    expect(foe.attack).toBe("bow")
    expect(run.hero.health).toBeLessThan(health)
  })

  it("bows at once to whom he has just hit, if they stay at his feet", () => {
    const after = (isHit: boolean) => {
      const run = chased()
      const foe = has(run, "bow", "windup")
      const does: string[] = []
      for (let i = 0; i < 400 && does.length < 2; i += 1) {
        const x = foe.x - 100
        Object.assign(run.hero, { x, y: roofIn(run, x), vx: 0, vy: 0 })
        run.hero.health = Math.max(run.hero.health, run.stats.health / 2)
        run.hero.safeSteps = isHit ? 0 : 2
        const { mood, attack } = foe
        step(run)
        const now = `${foe.mood} ${foe.attack}`
        if (mood === "rest" && now !== `${mood} ${attack}`) does.push(now)
      }
      return does[0]
    }
    expect(after(true)).toBe("windup bow")
    expect(after(false)).toBe("rest pant")
  })

  it("ends what he has begun before he cracks", () => {
    const run = chased()
    const foe = has(run, "boots", "windup")
    foe.health = PHASES[1].from * kindOf("bridegone").health - 1
    until(run, () => foe.mood === "strike")
    expect(foe.attack).toBe("boots")
    until(run, () => foe.attack === "crack")
  })

  it("lets whoever steps back go unbowed to", () => {
    const run = chased()
    const foe = him(run)
    until(run, () => foe.attack === "pant")
    for (let i = 0; i < 300 && foe.attack === "pant"; i += 1) {
      const far = i < 30 ? 2 : 4
      Object.assign(
        run.hero,
        onRoof(run.rooms[run.at].grid, foe.x - far * CELL),
      )
      step(run)
    }
    expect(foe.attack).toBe("bolt")
  })

  it("keeps his kettles from whoever he runs over", () => {
    const run = chased()
    const foe = has(run, "feet", "strike")
    Object.assign(run.hero, {
      x: foe.x + foe.facing * 90,
      y: foe.y,
      safeSteps: 0,
      vx: 0,
      vy: 0,
    })
    play(run, {}, 20)
    expect(run.hero.health).toBeLessThan(run.stats.health)
    expect(flightOf(foe).isHugged).toBe(true)
  })

  it("gets wherever he runs to on the roofs, also right behind a gap", () => {
    const run = chased()
    const foe = him(run)
    const { grid } = run.rooms[run.at]
    const places = Array.from({ length: 90 * 4 }, (_, i) => (3 + i / 4) * CELL)
    for (const x of places.filter((at) => roofAt(grid, at) !== null)) {
      for (const aside of [-6, -2, 2, 6]) {
        const from = x + aside * CELL
        if (roofAt(grid, from) === null) continue
        Object.assign(foe, onRoof(grid, from))
        setFlight(foe, { on: null, leap: null })
        const goal = { ...onRoof(grid, x), on: null }
        let steps = 0
        while (steps < 200 && !runTo(foe, run, goal, 8)) {
          foe.x += foe.vx
          foe.y += foe.vy
          steps += 1
        }
        expect(steps, `from ${from} to ${x}`).toBeLessThan(200)
      }
    }
  })

  it("comes down on the hero from above", () => {
    const run = chased()
    inPhase(run, 1)
    const foe = has(run, "spring", "windup")
    expect(flightOf(foe).on).not.toBeNull()
    expect(foe.y).toBeLessThan(roofIn(run, foe.x) - CELL)
    until(run, () => foe.mood === "strike")
    const { x } = run.hero
    until(run, () => foe.mood === "rest")
    expect(Math.abs(foe.x - x)).toBeLessThan(2 * CELL)
    expect(foe.y).toBe(roofIn(run, foe.x))
  })

  it("falls off a chimney that somebody strikes under him", () => {
    const run = chased()
    const foe = inPhase(run, 1)
    const [pot] = piecesOf(run, "flue")
    Object.assign(foe, { x: pot.homeX, y: pot.homeY - 57 })
    Object.assign(foe, { attack: "spring", mood: "windup", moodSteps: 0 })
    setFlight(foe, { on: pot.id, leap: null, isLong: false })
    strikeFrom(run, pot.homeX - 90, pot.homeY, 1)
    expect(foe.attack).toBe("dropped")
  })

  it("comes down with it when somebody strikes a post of his line", () => {
    const run = chased()
    inPhase(run, 1)
    const foe = has(run, "spring", "windup")
    const line = piecesOf(run, "washLine").find(
      ({ id }) => id === flightOf(foe).on,
    )!
    const x = line.homeX - (line.length * CELL) / 2
    strikeFrom(run, x - 70, roofIn(run, x), 1)
    expect(foe.attack).toBe("dropped")
    expect(line.state).toBe("slack")
    until(run, () => line.state === "")
  })

  it("throws his good slipper last, which fells him if it comes back", () => {
    const run = chased()
    const foe = has(run, "boots", "strike")
    const thrown: { look: string; vx: number }[] = []
    const seen = new Set<unknown>()
    while (foe.mood === "strike") {
      run.hero.safeSteps = 2
      step(run)
      for (const shot of run.shots) {
        if (seen.has(shot)) continue
        seen.add(shot)
        thrown.push({ look: shot.look, vx: shot.vx })
      }
    }
    const last = thrown.pop()!
    expect(last.look).toBe("slipper")
    expect(thrown.length).toBeGreaterThan(1)
    expect(thrown.every(({ look }) => look === "boot")).toBe(true)
    expect(Math.abs(last.vx)).toBeLessThan(Math.abs(thrown[0].vx))
    for (let i = 0; i < 90 && !isDown(foe); i += 1) {
      const slipper = run.shots.find(
        ({ look, age, isFriendly }) =>
          look === "slipper" && age > 20 && !isFriendly,
      )
      if (slipper) {
        const facing = slipper.vx > 0 ? -1 : 1
        const x = slipper.x - facing * 80
        const at = { x, y: slipper.y + 50, vx: 0, vy: 0, facing }
        Object.assign(run.hero, at)
      }
      run.hero.safeSteps = 2
      step(run, { attack: !!slipper && i % 12 < 6 })
    }
    expect(foe.attack).toBe("booted")
  })

  it("leaves nothing behind that hurts, half a second after it has come down", () => {
    const run = chased()
    const foe = has(run, "boots", "strike")
    until(run, () => foe.mood !== "strike")
    Object.assign(run.hero, onRoof(run.rooms[run.at].grid, foe.x + 5 * CELL))
    const lands = 62 + STEPS_PER_SECOND / 2
    const old = new Set(run.shots)
    for (let i = 0; i < lands; i += 1) {
      run.hero.safeSteps = 2
      step(run)
    }
    expect(run.shots.filter((shot) => old.has(shot))).toEqual([])
  })

  it.each([1, 2])("runs on to another house as he cracks, part %i", (phase) => {
    for (const hero of ["miller", "magpie"] as const) {
      const run = chased(hero)
      const foe = him(run)
      if (phase > 1) inPhase(run, phase - 1)
      until(run, () => !flightOf(foe).isLong)
      foe.health = PHASES[phase].from * kindOf("bridegone").health - 1
      until(run, () => foe.cracks === phase && foe.attack === "bolt")
      // At first he carries his kettles, and then they slip away from him.
      expect(isTaut(foe)).toBe(false)
      let steps = 0
      let nearest = Infinity
      while (flightOf(foe).isLong) {
        const right = foe.x > run.hero.x
        run.hero.safeSteps = 2
        step(run, { right, left: !right, jump: steps % 50 < 25 })
        steps += 1
        nearest = Math.min(nearest, farBetween(run))
      }
      // Nobody is left behind, and it isn't long.
      expect(steps).toBeLessThan(5 * 60)
      expect(nearest).toBeLessThan(4 * CELL)
    }
  })

  it("turns round at last, and whirls his kettles first", () => {
    for (const seed of [1, 2, 3]) {
      const run = chased("bellguard", seed)
      const foe = inPhase(run, PHASES.length - 1)
      until(run, () => foe.mood === "windup")
      expect(foe.attack).toBe("string")
    }
  })

  it("is tied up in his own string, if the kettles are struck as they come round", () => {
    const run = chased()
    inPhase(run, PHASES.length - 1)
    const foe = has(run, "string", "strike")
    const blow = { kind: "swing", damage: 9 } as never
    const meets = () => {
      const { x, y } = flightOf(foe).kettles
      Object.assign(run.hero, { x, y, move: "free" })
      kindOf("bridegone").feels?.(foe, run, blow)
    }
    // Not before they have gone over him once.
    meets()
    expect(isDown(foe)).toBe(false)
    until(run, () => foe.moodSteps > FIRST_STEPS)
    meets()
    expect(foe.attack).toBe("tied")
  })

  it("swings the kettles slowly over his head the first time", () => {
    const run = chased()
    inPhase(run, PHASES.length - 1)
    const foe = has(run, "string", "strike")
    const sides: number[] = []
    while (foe.mood === "strike") {
      run.hero.safeSteps = 2
      step(run)
      sides.push(Math.sign(flightOf(foe).kettles.x - foe.x))
    }
    // How long they take from one side to the other, each time.
    const turns: number[] = []
    let since = 0
    for (let i = 1; i < sides.length; i += 1) {
      if (sides[i] === sides[i - 1]) continue
      turns.push(i - since)
      since = i
    }
    const [first, second, third] = turns
    expect(first + second / 2).toBeGreaterThan(third * 1.3)
  })

  it("warns for 0.7 seconds at the least before each of his attacks", () => {
    const fastest = Math.min(...PHASES.map(({ pace }) => pace))
    for (const [name, { windupSteps }] of Object.entries(ATTACKS)) {
      const seconds = (windupSteps * fastest) / STEPS_PER_SECOND
      expect(seconds, name).toBeGreaterThanOrEqual(0.7)
    }
  })

  it("has his hat jump equally long before each blow, however fast he is", () => {
    const waits = [0, 1, 2].flatMap((phase) => {
      const run = chased()
      inPhase(run, phase)
      return ["boots", "bow", "string"].map((attack) => {
        const foe = has(run, attack, "windup")
        const jumps = () =>
          run.events.some((one) => one.type === "antic" && one.what === "ready")
        until(run, jumps)
        const jumped = run.step
        until(run, () => foe.mood === "strike")
        return run.step - jumped
      })
    })
    expect(new Set(waits).size).toBe(1)
  })

  it("has his kettles behind him before he whirls them", () => {
    const run = chased()
    const foe = has(run, "string", "windup")
    until(run, () => foe.mood === "strike")
    expect((flightOf(foe).kettles.x - foe.x) * foe.facing).toBeLessThan(0)
  })

  it("needs longer to get at his slipper than at another boot", () => {
    const [first, second, slipper] = throwsOf(him(chased()))
    expect(slipper - second).toBeGreaterThan(2 * (second - first))
  })
})

describe("an awning between the roofs", () => {
  const fallIn = (health: number) => {
    const run = meet()
    const [awning] = piecesOf(run, "awning")
    Object.assign(run.hero, { x: awning.homeX, y: 13 * CELL, health })
    let highest = Infinity
    for (let i = 0; i < 120; i += 1) {
      step(run)
      if (i > 40) highest = Math.min(highest, run.hero.y)
    }
    return { run, highest }
  }

  it("throws back up who falls in, over the roofs, for a little health", () => {
    const { run, highest } = fallIn(100)
    expect(highest).toBeLessThan(12 * CELL)
    expect(run.hero.health).toBeLessThan(100)
    expect(run.hero.health).toBeGreaterThan(70)
  })

  it("never takes the last of it", () => {
    const { run } = fallIn(2)
    expect(run.hero.health).toBe(1)
    expect(run.ending).toBe(null)
  })
})

describe("the washing", () => {
  it("is a quicker way than the roof under it", () => {
    const goneOn = (isUp: boolean) => {
      const run = chased("miller")
      const [line] = piecesOf(run, "washLine")
      const x = line.homeX - 2 * CELL
      const y = isUp ? line.homeY : roofIn(run, x)
      Object.assign(run.hero, { x, y, vx: 0, vy: 0, isGrounded: true })
      play(run, { right: true }, 30)
      return run.hero.x - x
    }
    expect(goneOn(true)).toBeGreaterThan(goneOn(false) * 1.15)
  })
})
