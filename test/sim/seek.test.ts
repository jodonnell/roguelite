import { describe, expect, it } from "vitest"
import { type FoeName, foes } from "@/src/sim/foes"
import { CELL, SCREEN_COLUMNS, SCREEN_ROWS } from "@/src/sim/grid"
import { SEEKS_AFTER } from "@/src/sim/seek"
import { isFoeInSight } from "@/src/sim/sight"
import { rooms } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { createFoe, kindOf, sendHome } from "@/src/sim/stepFoes"
import { foeOf, foesOf } from "./look"
import { play, runIn } from "./play"

const WIDE = SCREEN_COLUMNS * 2
const row = (inside: string) => `#${inside.padEnd(WIDE - 2, ".")}#`
const STONE = "#".repeat(WIDE)
const air = (rows: number) => Array.from({ length: rows }, () => row(""))

/** One hall of two screens, with the hero at its left end. */
const HALL = [STONE, ...air(SCREEN_ROWS - 3), row("....@"), STONE]
/** Two halls, one over the other, with the hero in the lower one. */
const lofts = (floor: string) => [
  STONE,
  ...air(SCREEN_ROWS - 2),
  floor,
  ...air(SCREEN_ROWS - 2),
  row("....@"),
  STONE,
]
const LOFT_FLOOR = (SCREEN_ROWS - 1) * CELL

const begin = (picture: readonly string[]) => {
  const run = runIn(picture.join("\n"))
  run.hero.safeSteps = 1e6
  return run
}

const put = (run: Run, kind: FoeName, x: number, y: number) => {
  const foe = createFoe(kind, 1 + foesOf(run).length, x, y)
  foesOf(run).push(foe)
  return foe
}

/** For how many steps nobody is in sight, for a hero that stands still. */
const comesAfter = (run: Run, most = 20 * 60) => {
  const foe = foeOf(run)
  for (let step = 0; step < most; step += 1) {
    if (isFoeInSight(foe, run)) return step
    play(run, {}, 1)
  }
  return Infinity
}

const FAR = (WIDE - 6) * CELL
const common = (Object.keys(foes) as FoeName[]).filter((kind) => {
  const { isBoss, isSecret, byCandle } = kindOf(kind)
  return !isBoss && !isSecret && !byCandle
})
const staying: readonly FoeName[] = ["moonbob", "eavesdropper"]
const notHere: readonly FoeName[] = ["vespergilt", "cousin"]
const coming = common.filter(
  (kind) => !staying.includes(kind) && !notHere.includes(kind),
)

describe.each(coming)("a %s that is out of sight", (kind) => {
  it("comes to a hero who only waits", () => {
    const run = begin(HALL)
    put(run, kind, FAR, run.hero.y - (kindOf(kind).flies ? 3 * CELL : 0))
    expect(isFoeInSight(foeOf(run), run)).toBe(false)
    expect(comesAfter(run)).toBeLessThan(SEEKS_AFTER + 8 * 60)
  })
})

describe("who is out of sight", () => {
  it.each(staying)("stays if it is tied to its place: a %s", (kind) => {
    const run = begin(HALL)
    const { x } = put(run, kind, FAR, run.hero.y - 5 * CELL)
    expect(comesAfter(run)).toBe(Infinity)
    expect(Math.abs(foeOf(run).x - x)).toBeLessThan(6 * CELL)
  })

  it.each(["crumbailiff", "fortywink"] as const)(
    "comes last if it guards its place, or sleeps: a %s",
    (kind) => {
      const run = begin(HALL)
      const foe = put(run, kind, FAR, run.hero.y)
      const other = put(run, "moonbob", FAR, run.hero.y - 5 * CELL)
      expect(comesAfter(run)).toBe(Infinity)
      foesOf(run).splice(foesOf(run).indexOf(other), 1)
      expect(comesAfter(run)).toBeLessThan(20 * 60)
      expect(foe.health).toBeGreaterThan(0)
    },
  )

  it("stays where it is at first", () => {
    const run = begin(HALL)
    const foe = put(run, "sloshpot", FAR, run.hero.y - 3 * CELL)
    play(run, {}, SEEKS_AFTER - 1)
    expect(foe.x).toBe(FAR)
  })

  it("neither winds up nor strikes on its way", () => {
    const run = begin(HALL)
    const foe = put(run, "biter", FAR, run.hero.y - 3 * CELL)
    while (!isFoeInSight(foe, run)) {
      expect(foe.mood).toBe("idle")
      play(run, {}, 1)
    }
  })

  it("is left to what it does once it is well in sight, and not on top of the hero", () => {
    const run = begin(HALL)
    const foe = put(run, "buttress", FAR, run.hero.y)
    comesAfter(run)
    while (foe.seeks) play(run, {}, 1)
    expect(isFoeInSight(foe, run)).toBe(true)
    expect(foe.x - run.hero.x).toBeGreaterThan(5 * CELL)
  })

  it("walks off a ledge and falls down to a hero", () => {
    const run = begin(lofts(`${"#".repeat(WIDE - 20)}${row("").slice(-20)}`))
    put(run, "candleback", CELL * 20, LOFT_FLOOR)
    expect(comesAfter(run)).toBeLessThan(20 * 60)
  })

  it("drops through a platform", () => {
    const thin = `${"#".repeat(WIDE - 30)}${"-".repeat(10)}${"#".repeat(20)}`
    const run = begin(lofts(thin))
    put(run, "buttress", CELL * 20, LOFT_FLOOR)
    expect(comesAfter(run)).toBeLessThan(20 * 60)
  })

  it("flies around what is in its way", () => {
    const run = begin(lofts(`${"#".repeat(WIDE - 20)}${row("").slice(-20)}`))
    put(run, "sloshpot", CELL * 8, LOFT_FLOOR - 2 * CELL)
    expect(comesAfter(run)).toBeLessThan(20 * 60)
  })

  it("hops up from ledge to ledge, if it isn't too heavy", () => {
    /** Ledges that lead up to the left, each so many cells over the last. */
    const stairs = Array.from({ length: SCREEN_ROWS + 9 }, (_, i) => {
      if (i % 3 > 0) return row("")
      const from = 6 * (i / 3)
      return row(`${".".repeat(from)}------`)
    })
    const climbs = (kind: FoeName) => {
      const run = begin([STONE, row(""), row("....@"), ...stairs, STONE])
      put(run, kind, 50 * CELL, (stairs.length + 3) * CELL)
      return comesAfter(run)
    }
    expect(climbs("candleback")).toBeLessThan(20 * 60)
    expect(climbs("buttress")).toBe(Infinity)
  })

  /** The wide ones are easily caught on what slants. */
  it.each([
    ["candleback", "sunkenKitchen", [13, 18], [37, 34]],
    ["rubric", "pendulumLoft", [9, 25], [26, 34]],
  ] as const)(
    "finds its way over slopes: a %s in %s",
    (kind, name, from, to) => {
      const run = begin([rooms[name].picture])
      foesOf(run).length = 0
      run.rooms[run.at].siege = null
      const at = { x: (to[0] + 0.5) * CELL, y: to[1] * CELL }
      run.hero.safeSteps = 1e6
      Object.assign(run.hero, at)
      const foe = put(run, kind, (from[0] + 0.5) * CELL, from[1] * CELL)
      for (let step = 0; step < 15 * 60 && !isFoeInSight(foe, run); step += 1)
        play(run, {}, 1)
      expect(isFoeInSight(foe, run)).toBe(true)
    },
  )

  it("stays if it can't get there", () => {
    const run = begin(lofts(STONE))
    const foe = put(run, "buttress", CELL * 40, LOFT_FLOOR)
    expect(comesAfter(run, 10 * 60)).toBe(Infinity)
    expect(Math.abs(foe.x - CELL * 40)).toBeLessThan(10 * CELL)
  })

  it("sleeps on if it is asleep", () => {
    const run = begin(HALL)
    const foe = put(run, "candleback", FAR, run.hero.y)
    foe.isAsleep = true
    play(run, {}, 10 * 60)
    expect(foe.x).toBe(FAR)
  })

  it("is back where it belongs when the hero has been away", () => {
    const run = begin(HALL)
    put(run, "sloshpot", FAR, run.hero.y - 3 * CELL)
    comesAfter(run)
    play(run, {}, 5 * 60)
    const [back] = sendHome(foesOf(run))
    expect(back.x).toBe(FAR)
  })
})
