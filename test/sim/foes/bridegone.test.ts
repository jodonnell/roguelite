import { describe, expect, it } from "vitest"
import type { Foe } from "@/src/sim/foes/foe"
import { ATTACKS } from "@/src/sim/foes/bridegoneAttacks"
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
/** He waits for who is far behind, so the hero is put nearer, and beside him as he pants. */
const follow = (run: Run) => {
  const foe = run.rooms[run.at].foes.find(({ flight }) => flight)
  if (!foe?.flight) return
  const { grid } = run.rooms[run.at]
  if (foe.attack === "pant") {
    Object.assign(run.hero, onRoof(grid, foe.x - foe.flight.way * 2 * CELL))
    return
  }
  if (Math.abs(foe.x - run.hero.x) < 6 * CELL) return
  Object.assign(run.hero, onRoof(grid, foe.x - foe.flight.way * 4 * CELL))
}
const until = (run: Run, isSo: () => boolean, keys: Partial<Input> = {}) => {
  for (let i = 0; i < 3000; i += 1) {
    if (isSo()) return
    run.hero.health = run.stats.health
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

  it("runs away, and harms nobody by that", () => {
    const run = chased()
    const foe = him(run)
    const before = farBetween(run)
    Object.assign(run.hero, { x: foe.x - 60, y: foe.y })
    const { health } = run.hero
    expect(farBetween(run)).toBeLessThan(before)
    while (foe.attack === "bolt") step(run)
    expect(run.hero.health).toBe(health)
    expect(farBetween(run)).toBeGreaterThan(2 * CELL)
  })

  it.each(["miller", "magpie", "doorward"] as const)(
    "is never long out of the sight of the %s who goes after him",
    (hero) => {
      const run = chased(hero)
      let away = 0
      let longest = 0
      let nearest = Infinity
      for (let i = 0; i < 1800; i += 1) {
        run.hero.health = run.stats.health
        const right = him(run).x > run.hero.x
        step(run, { right, left: !right, jump: i % 50 < 25 })
        away = farBetween(run) > 15 * CELL ? away + 1 : 0
        longest = Math.max(longest, away)
        if (i > 200) nearest = Math.min(nearest, farBetween(run))
      }
      expect(longest).toBeLessThan(150)
      expect(nearest).toBeLessThan(2 * CELL)
    },
  )

  it("falls flat over his kettles when they are struck as he runs", () => {
    const run = chased()
    const foe = him(run)
    until(run, () => isTaut(foe) && flightOf(foe).leap === null)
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
    until(run, () => foe.attack === "bolt")
    expect(isTaut(foe)).toBe(false)
    until(run, () => foe.attack === "bolt" && isTaut(foe))
  })

  it("leaves his kettles behind for a moment as he bolts, until the string is tight", () => {
    const run = chased()
    const foe = him(run)
    until(run, () => foe.attack === "pant")
    until(run, () => foe.attack === "bolt" && !flightOf(foe).isHugged)
    const { x } = flightOf(foe).kettles
    const from = foe.x
    play(run, {}, 15)
    expect(Math.abs(foe.x - from)).toBeGreaterThan(CELL)
    expect(flightOf(foe).kettles.x).toBe(x)
    until(run, () => flightOf(foe).kettles.x !== x)
  })

  it("gets his breath back only once the hero is there", () => {
    const run = chased()
    const foe = him(run)
    until(run, () => foe.attack === "pant")
    // He has stood there for a while, and nobody came near.
    Object.assign(run.hero, onRoof(run.rooms[run.at].grid, foe.x + 5 * CELL))
    play(run, {}, 30)
    expect(foe.attack).toBe("pant")
    const slowest = 40
    Object.assign(run.hero, { x: foe.x - 100, y: foe.y, vy: 0 })
    play(run, {}, slowest)
    expect(foe.attack).toBe("pant")
  })

  it("looks back for who doesn't come after him", () => {
    const run = chased()
    const foe = him(run)
    until(run, () => him(run).cracks === 0 && him(run).attack === "pant")
    const { grid } = run.rooms[run.at]
    const { way } = flightOf(foe)
    Object.assign(run.hero, onRoof(grid, foe.x + way * 16 * CELL))
    const farOff = () => Math.abs(him(run).x - run.hero.x)
    expect(farOff()).toBeGreaterThan(13 * CELL)
    for (let i = 0; i < 300 && farOff() > 13 * CELL; i += 1) step(run)
    expect(farOff()).toBeLessThanOrEqual(13 * CELL)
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

  it("only hops down when he is struck on a chimney", () => {
    const run = chased()
    const foe = him(run)
    const pots = piecesOf(run, "flue").map(({ id }) => id)
    until(
      run,
      () => foe.attack === "pant" && pots.includes(flightOf(foe).on ?? -1),
    )
    strikeFrom(run, foe.x - 80, foe.y + 20, 1)
    expect(isDown(foe)).toBe(false)
    until(run, () => flightOf(foe).on === null && flightOf(foe).leap === null)
    expect(foe.y).toBe(roofAt(run.rooms[run.at].grid, foe.x))
  })

  it("comes down with the washing when somebody strikes a post of his line", () => {
    const run = chased()
    const foe = inPhase(run, 1)
    const lines = piecesOf(run, "washLine").map(({ id }) => id)
    until(run, () => lines.includes(flightOf(foe).on ?? -1))
    const line = piecesOf(run, "washLine").find(
      ({ id }) => id === flightOf(foe).on,
    )!
    const x = line.homeX - (line.length * CELL) / 2
    const y = roofAt(run.rooms[run.at].grid, x)!
    strikeFrom(run, x - 70, y, 1)
    expect(foe.attack).toBe("dropped")
    expect(line.state).toBe("slack")
    until(run, () => line.state === "")
  })

  it("dives into a chimney, and is smoked out of the one that coughs", () => {
    const run = chased()
    const foe = inPhase(run, 2)
    until(run, () => foe.attack === "pots" && foe.moodSteps > 5)
    const pot = piecesOf(run, "flue").find(({ id }) => id === flightOf(foe).on)!
    expect(pot.state).toBe("coughs")
    strikeFrom(run, pot.homeX - 90, pot.homeY, 1)
    expect(foe.attack).toBe("smoked")
  })

  it("comes out of it by himself otherwise, and hurts who stands on it", () => {
    const run = chased()
    const foe = inPhase(run, 2)
    until(run, () => foe.attack === "pots" && foe.mood === "windup")
    const pot = piecesOf(run, "flue").find(({ id }) => id === flightOf(foe).on)!
    const { health } = run.hero
    for (let i = 0; i < 200 && foe.mood !== "rest"; i += 1) {
      Object.assign(run.hero, { x: pot.homeX, y: pot.homeY, vx: 0, vy: 0 })
      step(run)
    }
    expect(run.hero.health).toBeLessThan(health)
    expect(foe.safeSteps).toBe(0)
  })

  it.each([
    ["boot", "reels"],
    ["slipper", "booted"],
  ] as const)("minds when his own %s comes back: he %s", (which, how) => {
    const run = chased()
    const foe = him(run)
    for (let i = 0; i < 6000 && foe.attack !== how; i += 1) {
      follow(run)
      foe.health = kindOf("bridegone").health
      const boot = run.shots.find(({ look, age }) => look === which && age > 20)
      if (boot && !boot.isFriendly) {
        const facing = boot.vx > 0 ? -1 : 1
        const x = boot.x - facing * 80
        Object.assign(run.hero, { x, y: boot.y + 50, vx: 0, vy: 0, facing })
      }
      run.hero.safeSteps = 2
      step(run, { attack: !!boot && i % 12 < 6 })
    }
    expect(foe.attack).toBe(how)
    expect(isDown(foe)).toBe(which === "slipper")
  })

  it("throws his good slipper last, and slower than the boots", () => {
    const run = chased()
    const thrown: { look: string; vx: number; far: number }[] = []
    until(run, () => him(run).attack === "boots")
    const seen = new Set<unknown>()
    while (him(run).attack === "boots") {
      run.hero.safeSteps = 2
      step(run)
      for (const shot of run.shots) {
        if (seen.has(shot)) continue
        seen.add(shot)
        thrown.push({ look: shot.look, vx: shot.vx, far: farBetween(run) })
      }
    }
    expect(thrown.length).toBeGreaterThan(1)
    const last = thrown.pop()!
    expect(last.look).toBe("slipper")
    expect(thrown.every(({ look }) => look === "boot")).toBe(true)
    expect(Math.abs(last.vx)).toBeLessThan(Math.abs(thrown[0].vx))
  })

  it("can't be felled again before he has run once more", () => {
    const run = chased()
    const foe = him(run)
    fallFlat(foe, run, "tripped")
    until(run, () => foe.attack === "bolt")
    expect(flightOf(foe).isHugged).toBe(true)
    const boot = { kind: "shot", look: "slipper" } as const
    kindOf("bridegone").feels?.(foe, run, { ...boot, damage: 9 } as never)
    expect(isDown(foe)).toBe(false)
  })

  it.each([1, 2])("runs far as he cracks, into part %i", (phase) => {
    for (const hero of ["miller", "magpie"] as const) {
      const run = chased(hero)
      const foe = him(run)
      if (phase > 1) inPhase(run, phase - 1)
      until(run, () => !flightOf(foe).isLong)
      foe.health = PHASES[phase].from * kindOf("bridegone").health - 1
      until(run, () => foe.cracks === phase && foe.attack === "bolt")
      let steps = 0
      // At first he carries his kettles, and then they slip away from him.
      expect(isTaut(foe)).toBe(false)
      let wasTaut = false
      while (foe.attack === "bolt") {
        const right = foe.x > run.hero.x
        run.hero.safeSteps = 2
        step(run, { right, left: !right, jump: steps % 50 < 25 })
        steps += 1
        wasTaut ||= isTaut(foe)
      }
      expect(wasTaut).toBe(true)
      expect(steps).toBeGreaterThan(1.6 * 60)
      expect(steps).toBeLessThan(3.8 * 60)
      expect(farBetween(run)).toBeLessThan(13 * CELL)
    }
  })

  it("turns round at a quarter of his health, and whirls his kettles first", () => {
    expect(PHASES.at(-1)!.from).toBe(0.25)
    for (const seed of [1, 2, 3]) {
      const run = chased("bellguard", seed)
      const foe = inPhase(run, 3)
      until(run, () => foe.mood === "windup")
      expect(foe.attack).toBe("string")
    }
  })

  it("is felled at the last gable by nothing but his own string", () => {
    const run = chased()
    const foe = inPhase(run, 3)
    until(run, () => foe.attack === "string" && foe.mood === "strike")
    const { feels } = kindOf("bridegone")
    const blow = { kind: "swing", damage: 9 } as never
    const meets = () => {
      const { x, y } = flightOf(foe).kettles
      Object.assign(run.hero, { x, y, move: "free" })
      feels?.(foe, run, blow)
    }
    feels?.(foe, run, { kind: "shot", look: "slipper", damage: 9 } as never)
    // Not before they have gone over him once.
    meets()
    expect(isDown(foe)).toBe(false)
    const { way } = flightOf(foe)
    while (foe.moodSteps < 70) {
      const x = foe.x - way * 6 * CELL
      Object.assign(run.hero, { x, y: roofIn(run, x), vx: 0, vy: 0 })
      run.hero.safeSteps = 2
      step(run)
    }
    meets()
    expect(foe.attack).toBe("tied")
  })

  it("turns round at the last gable, and is tied up in his own string", () => {
    const run = chased()
    const foe = inPhase(run, 3)
    until(run, () => foe.attack === "string" && foe.mood === "strike")
    for (let i = 0; i < 200 && foe.mood === "strike"; i += 1) {
      const x = foe.x - 300
      Object.assign(run.hero, { x, y: roofIn(run, x), vx: 0, vy: 0, facing: 1 })
      run.hero.safeSteps = 2
      step(run, { attack: i % 14 < 6 })
    }
    expect(foe.attack).toBe("tied")
  })

  it("swings the kettles slowly over his head the first time", () => {
    const run = chased()
    const foe = him(run)
    foe.cracks = PHASES.length - 1
    Object.assign(foe, { attack: "string", mood: "strike", moodSteps: 0 })
    const sides: number[] = []
    for (let i = 0; i < 200 && him(run).mood === "strike"; i += 1) {
      run.hero.safeSteps = 2
      step(run)
      sides.push(Math.sign(flightOf(him(run)).kettles.x - him(run).x))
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

  it("warns before each of his attacks", () => {
    for (const [name, { windupSteps }] of Object.entries(ATTACKS)) {
      // Out of a chimney he comes later the farther off the hero is.
      if (name !== "pots") expect(windupSteps, name).toBeGreaterThan(20)
    }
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
  it("takes one to his kettles on his long run, and the roof doesn't", () => {
    const nearest = (isUp: boolean) => {
      const run = chased("miller")
      const foe = inPhase(run, 1)
      until(run, () => !flightOf(foe).isLong)
      const [line] = piecesOf(run, "washLine").toSorted(
        (a, b) => a.homeX - b.homeX,
      )
      const x = line.homeX - 2 * CELL
      foe.health = PHASES[2].from * kindOf("bridegone").health - 1
      until(run, () => foe.cracks === 2)
      Object.assign(foe, onRoof(run.rooms[run.at].grid, x + 5 * CELL))
      foe.flight = { ...flightOf(foe), on: null, leap: null }
      const y = isUp ? line.homeY : roofIn(run, x)
      const still = () => Object.assign(run.hero, { x, y, vx: 0, vy: 0 })
      while (foe.attack === "crack") {
        still()
        step(run)
      }
      let least = Infinity
      while (foe.attack === "bolt") {
        run.hero.safeSteps = 2
        step(run, { right: true })
        if (!isTaut(foe)) continue
        least = Math.min(least, flightOf(foe).kettles.x - run.hero.x)
      }
      return least
    }
    expect(nearest(true)).toBeLessThan(nearest(false) - CELL)
  })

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
