import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { createFoe } from "@/src/sim/stepFoes"
import { play, playUntil, runIn } from "../play"

/** Where the spool stands. It rolls down by one cell. */
const FLOOR = 4 * CELL

const toRun = () => {
  const run = runIn(
    String.raw`
################
#..............#
#..............#
#.1............#
####\\.........#
#######.....####
#######.....####
#######.....####
################
`,
    { furniture: { 1: "spool" } },
  )
  const [spool] = run.rooms[run.at].pieces
  run.hero.x = 1.6 * CELL
  run.hero.y = FLOOR
  run.hero.facing = 1
  run.hero.safeSteps = 100_000
  return { run, spool }
}
const isOver = (x: number) => x > 7 * CELL && x < 12 * CELL

describe("the spool", () => {
  it("rolls down and over the gap, and stays on the other side", () => {
    const { run, spool } = toRun()
    playUntil(run, () => spool.state === "rolls", { attack: true })
    playUntil(run, () => spool.state === "lies")
    expect(spool.x).toBeGreaterThan(12 * CELL)
    expect(spool.y).toBe(FLOOR + CELL)
  })

  it("hurts the foes that it rolls over", () => {
    const { run, spool } = toRun()
    const foe = createFoe("puddlewick", 0, 13 * CELL, FLOOR + CELL)
    run.rooms[run.at].foes.push(foe)
    const { health } = foe
    playUntil(run, () => spool.state === "rolls", { attack: true })
    playUntil(run, () => foe.health < health)
  })

  it("leaves a bridge of ribbon", () => {
    const { run, spool } = toRun()
    playUntil(run, () => spool.state === "rolls", { attack: true })
    playUntil(run, () => spool.state === "lies")
    playUntil(run, () => isOver(run.hero.x - 2 * CELL), { right: true })
    play(run, {}, 30)
    expect(run.hero.y).toBe(FLOOR + CELL)
    expect(run.hero.isGrounded).toBe(true)
  })
})
