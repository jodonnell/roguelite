import { describe, expect, it } from "vitest"
import { boxOf } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { playUntil, runIn } from "../play"
import { pieceOf, strikeAt } from "./roomWith"

/** A cheese at the top of a hill, with a floor of boards over a cellar at its foot. */
const hill = (foot = "#..222222........") =>
  runIn(
    String.raw`
################################
#..............................#
#..............................#
#..............................#
#..............................#
#........................1....@#
#......................//#######
#....................//#########
#..................//###########
${foot}`.trimEnd() +
      String.raw`//#############
################################
#..............#################
#..............#################
#..............#################
#..............#################
################################
`,
    { furniture: { 1: "cheese", 2: "boards" } },
  )
const TOP = 6 * CELL
const FOOT = 10 * CELL
const PLAIN_FOOT = "#................"

describe("a wheel of cheese", () => {
  it("stays where it is until its wedge is struck", () => {
    const run = hill()
    playUntil(run, ({ step }) => step > 60)
    expect(pieceOf(run, 0).y).toBe(TOP)
    expect(pieceOf(run, 0).x).toBe(pieceOf(run, 0).homeX)
  })

  it("gives time to get away, and then rolls down to the foot of the hill", () => {
    const run = hill(PLAIN_FOOT)
    const { homeX } = pieceOf(run)
    strikeAt(run)
    playUntil(run, () => pieceOf(run).state === "rolls")
    expect(pieceOf(run).x).toBe(homeX)
    const events = playUntil(run, () => pieceOf(run).state === "lies")
    expect(events).toContainEqual(
      expect.objectContaining({ piece: "cheese", what: "crash" }),
    )
    expect(pieceOf(run).y).toBe(FOOT)
  })

  it("breaks through boards, and lies in the cellar as a step", () => {
    const run = hill()
    const cheese = run.rooms[run.at].pieces.find(
      ({ kind }) => kind === "cheese",
    )
    strikeAt(run)
    playUntil(run, () => cheese?.state === "lies")
    expect(cheese?.y).toBe(15 * CELL)
    expect(run.rooms[run.at].grid[10]).toContain("empty")
  })

  it("rolls over the foes in its way, and hurts a hero in it", () => {
    const run = hill(PLAIN_FOOT.replace(".....", ".c..."))
    const [foe] = run.rooms[run.at].foes
    const { health } = foe
    foe.stunSteps = 1e6
    Object.assign(run.hero, { x: 10 * CELL, y: FOOT })
    strikeAt(run)
    playUntil(run, () => pieceOf(run).state === "lies")
    expect(run.rooms[run.at].foes[0]?.health ?? 0).toBeLessThan(health)
    expect(run.hero.health).toBeLessThan(run.stats.health)
  })

  it("does nothing to a hero behind it", () => {
    const run = hill(PLAIN_FOOT)
    strikeAt(run)
    playUntil(run, () => pieceOf(run).state === "lies")
    expect(boxOf(run.hero).left).toBeGreaterThan(pieceOf(run).homeX)
    expect(run.hero.health).toBe(run.stats.health)
  })
})
