import { describe, expect, it } from "vitest"
import { foes } from "@/src/sim/foes"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { AIMS, tapePartsOf } from "@/src/sim/foes/tapewyrm"
import { boxesOf, harmsOf } from "@/src/sim/stepFoes"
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
const FLOOR = 8 * CELL

describe("the tapewyrm", () => {
  it("crawls along the floor, and never leaves it", () => {
    const run = runIn(ROOM.replace("@", ".").replace("#....", "#@..."))
    const wyrm = wyrmOf(run)
    run.hero.y = 2 * CELL
    run.hero.safeSteps = 1e6
    const { x } = wyrm
    let farthest = 0
    for (let i = 0; i < 300; i += 1) {
      play(run, {}, 1)
      farthest = Math.max(farthest, Math.abs(wyrm.x - x))
      expect(wyrm.y).toBeCloseTo(FLOOR)
    }
    expect(farthest).toBeGreaterThan(CELL)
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
    expect(wyrmOf(run).x).toBeLessThan(1.1 * CELL + tapewyrm.width / 2)
    playUntil(run, is("windup", ""))
    expect(wyrmOf(run).facing).toBe(1)
  })

  it("can be hit in the hoop that it makes of itself", () => {
    const run = runIn(ROOM)
    playUntil(run, is("windup", ""))
    const wyrm = wyrmOf(run)
    const topOf = () => Math.min(...boxesOf(wyrm).map(({ top }) => top))
    const before = topOf()
    play(run, {}, AIMS.arched)
    expect(topOf()).toBeLessThan(before)
    expect(harmsOf(wyrm)).toHaveLength(1)
  })

  it("flies so low along its tape that a jump is enough", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 1e6
    playUntil(run, is("strike", "reel"))
    const tops = harmsOf(wyrmOf(run)).map(({ top }) => top)
    expect(Math.max(...tops)).toBeGreaterThan(FLOOR - tapewyrm.height)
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

  it("misses whoever jumps over it too as it comes along", () => {
    const run = runIn(ROOM)
    playUntil(run, is("strike", ""))
    playUntil(run, is("windup", "reel"), { jump: true })
    playUntil(run, is("strike", "reel"))
    const wyrm = wyrmOf(run)
    playUntil(run, () => wyrm.x - run.hero.x < 4.5 * CELL)
    playUntil(run, () => wyrm.mood === "rest", { jump: true })
    expect(run.hero.health).toBe(run.stats.health)
  })

  it("snaps when it is hit while its tape is out, and lies there", () => {
    const run = runIn(ROOM)
    run.hero.safeSteps = 1e6
    playUntil(run, is("windup", "reel"))
    hurtFoe(run, wyrmOf(run), 1, 1)
    playUntil(run, is("rest", "snapped"), {}, 40)
    play(run, {}, 40)
    expect(wyrmOf(run).y).toBeCloseTo(FLOOR)
    expect(tapePartsOf(wyrmOf(run))).toHaveLength(0)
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
    const { x } = wyrmOf(run)
    playUntil(run, is("rest", ""), {}, 60)
    expect(wyrmOf(run).x).toBe(x)
  })
})
