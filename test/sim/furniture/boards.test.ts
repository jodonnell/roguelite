import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "../play"
import { pieceOf } from "./roomWith"

/** A floor of boards over a cellar, with a chandelier over them. */
const ballroom = (row = "........@.......") =>
  runIn(
    `
################
#..............#
#..............#
#.......1......#
#..............#
#..............#
${row}
#....222222....#
################
#..............#
#..............#
#..............#
################
`,
    { furniture: { 1: "chandelier", 2: "boards" } },
  )
const FLOOR = 8 * CELL
const cutDown = (run: Run) => {
  pieceOf(run).state = "creaks"
  return playUntil(run, () => pieceOf(run).state === "lies")
}

describe("a floor of boards", () => {
  it("holds whoever stands on it, or plunges down on it", () => {
    const run = ballroom("#.......@......#")
    playUntil(run, ({ hero }) => hero.isGrounded)
    play(run, { jump: true }, 10)
    play(run, { down: true, attack: true }, 60)
    expect(run.hero.y).toBe(FLOOR)
  })

  it("breaks under a chandelier, which goes on down to the cellar", () => {
    const run = ballroom("#@.............#")
    const events = cutDown(run)
    expect(events).toContainEqual(
      expect.objectContaining({ piece: "boards", what: "breaks" }),
    )
    expect(pieceOf(run).y).toBeGreaterThan(FLOOR)
  })

  it("lets whoever stood on it fall through, and leaves the stone beside it", () => {
    const run = ballroom("#....@.........#")
    playUntil(run, ({ hero }) => hero.isGrounded)
    cutDown(run)
    playUntil(run, ({ hero }) => hero.isGrounded)
    expect(run.hero.y).toBeGreaterThan(FLOOR)
    const { grid } = run.rooms[run.at]
    expect(grid[8].filter((cell) => cell === "empty")).toHaveLength(6)
  })
})
