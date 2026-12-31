import { describe, expect, it } from "vitest"
import { foes } from "@/src/sim/foes"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { boxesOf } from "@/src/sim/stepFoes"
import { play, playUntil, runIn } from "../play"

const wyrmOf = (run: Run) => {
  const wyrm = run.rooms[run.at].foes.find(({ kind }) => kind === "tapewyrm")
  if (!wyrm) throw new Error("No wyrm here")
  return wyrm
}
const { mark, tapewyrm } = { mark: foes.tapewyrm.mark, tapewyrm: foes.tapewyrm }
const is = (mood: string, attack: string) => (run: Run) =>
  wyrmOf(run).mood === mood && wyrmOf(run).attack === attack

const ROOM = `
################
#..............#
#..............#
#..............#
#..............#
#..............#
#..............#
#.......@....${mark}.#
################
`
/** The hero stands high up in the middle, on a block. */
const HIGH = ROOM.replace("#.......@....", "#.......#....").replace(
  "#..............#\n#.......#",
  "#.......@......#\n#.......#",
)
const RIGHT_WALL = 15 * CELL
const FLOOR = 8 * CELL

describe("the tapewyrm", () => {
  it("climbs the wall until it is as high as the hero", () => {
    const run = runIn(HIGH)
    run.hero.safeSteps = 1e6
    playUntil(run, is("windup", ""))
    const wyrm = wyrmOf(run)
    expect(wyrm.y).toBeLessThan(FLOOR - CELL / 2)
    expect(wyrm.x + wyrm.width / 2).toBeGreaterThan(RIGHT_WALL - 12)
    expect(wyrm.facing).toBe(-1)
  })

  it("lets go of a wall that ends over a door, to get down to the hero", () => {
    const rows = ROOM.trim().split("\n")
    const run = runIn(
      rows
        .map((row, i) => (i > 4 && i < 8 ? `${row.slice(0, -1)}R` : row))
        .map((row) => row.replace(mark, "."))
        .with(3, `#.............${mark}#`)
        .join("\n"),
    )
    playUntil(run, is("windup", ""))
    expect(wyrmOf(run).y).toBeCloseTo(FLOOR)
    playUntil(run, ({ hero, stats }) => hero.health < stats.health, {}, 90)
  })

  it("gets over a step that its tape goes over", () => {
    const run = runIn(ROOM.replace("#.......@....", "#..@.....#..."))
    run.hero.safeSteps = 1e6
    const wyrm = wyrmOf(run)
    // Its middle is just over the block.
    const y = FLOOR - CELL + wyrm.height / 2 - 6
    Object.assign(wyrm, { y, aimX: CELL, facing: -1, attack: "reel" })
    Object.assign(wyrm, { mood: "strike", moodSteps: 0 })
    playUntil(run, () => wyrm.mood === "rest", {}, 90)
    expect(wyrm.x).toBeLessThan(3 * CELL)
  })

  it("doesn't measure a block that is between it and the hero", () => {
    const run = runIn(ROOM.replace("#.......@....", "#.......@.#.."))
    play(run, {}, 200)
    expect(wyrmOf(run).mood).toBe("idle")
  })

  it("measures whoever stands before it, from one wall to the other", () => {
    const run = runIn(ROOM)
    playUntil(run, is("windup", ""))
    expect(run.hero.health).toBe(run.stats.health)
    playUntil(run, ({ hero, stats }) => hero.health < stats.health, {}, 90)
    playUntil(run, is("windup", "reel"), {}, 90)
    expect(
      Math.min(...boxesOf(wyrmOf(run)).map(({ left }) => left)),
    ).toBeLessThan(CELL + 10)
  })

  it("misses whoever jumps over its tape in time", () => {
    const run = runIn(ROOM)
    playUntil(run, is("strike", ""))
    playUntil(run, is("windup", "reel"), { jump: true })
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("then hauls itself over to the other wall by its tape", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 1e6
    playUntil(run, is("strike", "reel"))
    playUntil(run, () => wyrmOf(run).mood === "rest", {}, 90)
    expect(wyrmOf(run).x).toBeLessThan(3 * CELL)
    playUntil(run, is("windup", ""))
    expect(wyrmOf(run).facing).toBe(1)
  })

  it("hurts nobody with a tape that is only taut", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 1e6
    playUntil(run, is("windup", "reel"))
    run.hero.safeSteps = 0
    play(run, {}, 15)
    expect(wyrmOf(run).mood).toBe("windup")
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("snaps when its tape is hit, falls down and lies there", () => {
    const run = runIn(HIGH)
    run.hero.safeSteps = 1e6
    playUntil(run, is("windup", "reel"))
    hurtFoe(run, wyrmOf(run), 1, 1)
    playUntil(run, is("rest", "snapped"), {}, 40)
    play(run, {}, 40)
    expect(wyrmOf(run).y).toBeCloseTo(FLOOR)
    expect(boxesOf(wyrmOf(run))).toHaveLength(1)
    expect(tapewyrm.softness?.(wyrmOf(run))).toBeGreaterThan(1)
    run.hero.x = wyrmOf(run).x
    run.hero.y = FLOOR
    run.hero.safeSteps = 0
    play(run, {}, 10)
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("stays where it is if there is nothing to hook its tape to", () => {
    const wide = ROOM.trim()
      .split("\n")
      .map((row) => row.slice(0, 1) + row[1].repeat(24) + row.slice(1))
      .join("\n")
    const run = runIn(wide)
    run.hero.safeSteps = 1e6
    playUntil(run, is("strike", ""))
    playUntil(run, is("rest", ""), {}, 60)
    expect(wyrmOf(run).x).toBeGreaterThan(37 * CELL)
  })
})
