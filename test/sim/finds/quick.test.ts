import { describe, expect, it } from "vitest"
import type { Foe } from "@/src/sim/foes/foe"
import type { FindName } from "@/src/sim/finds"
import { BITE_COST } from "@/src/sim/finds/purseWithTeeth"
import { statsOf } from "@/src/sim/heirs"
import type { WeaponName } from "@/src/sim/weapons"
import { kindOf } from "@/src/sim/stepFoes"
import { play, playUntil } from "../play"
import { fieldWith, lossOf, plungeDown, putFoe } from "./field"

/*
 * Finds with those who hit again and again: the woodpecker, and whoever comes
 * down on a foe, bounces and comes down again.
 */

const holding = (weapon: WeaponName, finds: readonly FindName[]) => {
  const run = fieldWith(finds)
  run.weapon = weapon
  run.stats = statsOf(run.heir, {}, weapon)
  run.gold = 1000
  return run
}

/** Pecks at one foe for so long, and tells what came of it. */
const peckWith = (finds: readonly FindName[], steps = 300) => {
  const run = holding("woodpecker", finds)
  const foe = putFoe(run, 80)
  const { y } = foe
  const events = Array.from({ length: steps }, () => {
    // It stands its ground.
    Object.assign(foe, { x: run.hero.x + 80, y, vx: 0, vy: 0 })
    return play(run, { attack: true }, 1)
  }).flat()
  const does = finds.length > 0 ? finds[0] : null
  return {
    run,
    loss: lossOf(foe),
    did: events.filter((one) => one.type === "find" && one.find === does)
      .length,
  }
}
const alone = peckWith([])

/** Comes down on a foe so many times, and bounces off it each time. */
const bounceOn = (finds: readonly FindName[], times: number) => {
  const run = holding("steeple", finds)
  putFoe(run, 0)
  // Out of reach of the weapon itself.
  const beside = putFoe(run, 150)
  const { x } = beside
  const losses = Array.from({ length: times }, () => {
    const before = beside.health
    Object.assign(beside, { x, vx: 0 })
    Object.assign(run.rooms[run.at].foes[0], { x: x - 150, vx: 0 })
    run.hero.x = x - 150
    plungeDown(run)
    play(run, {}, 3)
    return before - beside.health
  })
  return { run, losses }
}

describe("finds with a weapon that pecks", () => {
  it.each(["jamJarEcho", "threeLeggedMetronome", "purseWithTeeth"] as const)(
    "%s makes it no weaker, and doesn't act at every peck",
    (find) => {
      const { loss, did } = peckWith([find])
      expect(loss).toBeGreaterThan(alone.loss)
      expect(did).toBeGreaterThan(1)
      // A foe that is pecked at feels far more than so many blows.
      expect(did).toBeLessThan(300 / 20)
    },
  )

  it("has the purse eat for a mouthful, and not for a peck", () => {
    const { run, did } = peckWith(["purseWithTeeth"])
    expect(1000 - run.gold).toBe(did * BITE_COST)
  })

  it("has the dragon breathe once at a time", () => {
    const run = holding("woodpecker", ["dragonsLeftovers"])
    putFoe(run, 80)
    run.finds.tallies.dragonsLeftovers = 3
    play(run, { attack: true }, 1)
    playUntil(run, ({ finds }) => finds.things.length === 0, { attack: true })
    expect(run.finds.tallies.dragonsLeftovers).toBe(2)
  })
})

describe("finds with a weapon that is held back", () => {
  it("has the dragon's fire wait for the blow", () => {
    const run = holding("clapper", ["dragonsLeftovers"])
    const foe = putFoe(run, run.stats.reach + 200)
    run.finds.tallies.dragonsLeftovers = 1
    play(run, { attack: true }, 40)
    expect(run.hero.charge).toBeGreaterThan(0)
    expect(lossOf(foe)).toBe(0)
    play(run, {}, 10)
    expect(lossOf(foe)).toBeGreaterThan(0)
  })
})

describe("finds with one bounce after the other", () => {
  it("has thunder rest before it strikes again", () => {
    const { run, losses } = bounceOn(["sockThunder"], 6)
    const strikes = losses.filter((loss) => loss > 0).length
    expect(losses[0]).toBeGreaterThan(0)
    expect(losses[1]).toBe(0)
    expect(strikes).toBeLessThanOrEqual(3)
    play(run, {}, 120)
    const [first, beside] = run.rooms[run.at].foes
    const before = beside.health
    run.hero.x = first.x
    plungeDown(run)
    play(run, {}, 3)
    expect(beside.health).toBeLessThan(before)
  })

  it("has the cushion begin anew after its largest burst", () => {
    const { losses } = bounceOn(["duchessCushion"], 6)
    expect(losses[4]).toBeGreaterThan(losses[0])
    expect(losses[5]).toBeCloseTo(losses[0])
  })
})

describe("what finds do by themselves", () => {
  it("doesn't hold the game up", () => {
    const frozenWith = (finds: readonly FindName[]) => {
      const run = fieldWith(finds)
      const foe = putFoe(run, 100)
      const { x } = foe
      let frozen = 0
      for (let i = 0; i < 400; i += 1) {
        foe.x = x
        play(run, { attack: i % 40 === 0 }, 1)
        if (run.freeze > 0) frozen += 1
      }
      return frozen
    }
    expect(frozenWith(["jamJarEcho", "threeLeggedMetronome"])).toBe(
      frozenWith([]),
    )
  })
})

describe("finds with a boss that is worn out", () => {
  /** Strikes so many blows at one that rests, or that doesn't, and waits. */
  const lossIn = (mood: "idle" | "rest", finds: readonly FindName[]) => {
    const run = fieldWith(finds)
    run.gold = 1000
    const boss = putFoe(run, 100, { kind: "huffkin" })
    const { x, y } = boss
    for (let i = 0; i < 180; i += 1) {
      Object.assign(boss, { x, y, mood, vx: 0, vy: 0, stunSteps: 2 })
      play(run, { attack: i % 40 === 0 && i < 120 }, 1)
    }
    return lossOf(boss)
  }
  const softness = kindOf("huffkin").softness?.({
    mood: "rest",
  } as Foe)

  it.each([
    "jamJarEcho",
    "threeLeggedMetronome",
    "purseWithTeeth",
    "cometOnALeash",
  ] as const)("%s does as much more to it as a blow does", (find) => {
    expect(softness).toBeGreaterThan(1)
    const plain = lossIn("idle", [find])
    expect(plain).toBeGreaterThan(lossIn("idle", []))
    expect(lossIn("rest", [find]) / plain).toBeCloseTo(softness ?? 1)
  })
})
