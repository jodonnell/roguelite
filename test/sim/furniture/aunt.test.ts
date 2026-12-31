import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import { aunt, SOLE } from "@/src/sim/furniture/aunt"
import { strikeFurniture } from "@/src/sim/stepFurniture"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "../play"

const LONG = -SOLE.x / CELL + 6
const row = (marks: string) => `#${marks.padEnd(LONG - 2, ".")}#`
const gallery = () =>
  runIn(
    [
      "#".repeat(LONG),
      ...Array.from({ length: 12 }, () => row("")),
      row(`..@.......w${".".repeat(LONG - 16)}1`),
      "#".repeat(LONG),
    ].join("\n"),
    { furniture: { 1: "aunt" } },
  )
const tickle = (run: Run) => {
  const [piece] = run.rooms[run.at].pieces
  run.hero.struck = []
  for (const box of aunt.boxes?.(piece, run) ?? []) strikeFurniture(run, box)
  return piece
}

describe("the statue of the aunt", () => {
  it("laughs when her sole is tickled, and tosses up all foes", () => {
    const run = gallery()
    const [foe] = run.rooms[run.at].foes
    play(run, {}, 5)
    const { y } = foe
    const piece = tickle(run)
    expect(piece.state).toBe("laughs")
    playUntil(run, () => foe.y < y - CELL, {}, 60)
    expect(foe.stunSteps).toBeGreaterThan(0)
    playUntil(run, () => piece.state === "")
  })

  it("loses her pearls only once", () => {
    const run = gallery()
    const { loot } = run.rooms[run.at]
    const piece = tickle(run)
    playUntil(run, () => loot.length > 0)
    playUntil(run, () => piece.state === "")
    const { length } = loot
    tickle(run)
    playUntil(run, () => piece.state === "")
    expect(loot).toHaveLength(length)
  })
})
