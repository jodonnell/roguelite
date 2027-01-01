import { describe, expect, it } from "vitest"
import { LINES } from "@/src/sim/furniture/goodLine"
import { strikeFurniture } from "@/src/sim/stepFurniture"
import type { Run } from "@/src/sim/state"
import { play, playUntil, runIn } from "../play"

const HALL = `
####################
#..................#
#..................#
#..................#
#.........1........#
#..................#
#..................#
#..................#
#@........2........#
####################
`
const hall = () => {
  const run = runIn(HALL, { furniture: { 1: "inkNib", 2: "goodLine" } })
  const [nib, page] = run.rooms[run.at].pieces
  return { run, nib, page }
}

/** Hits the pen, and waits until its drop has come down. */
const write = (run: Run) => {
  const [nib] = run.rooms[run.at].pieces
  const { x, y } = nib
  strikeFurniture(
    run,
    { left: x - 9, right: x + 9, top: y - 60, bottom: y - 9 },
    [],
  )
  playUntil(run, () => nib.state === "falls")
  playUntil(run, () => nib.state === "")
}

describe("the page under the pen", () => {
  it("has one line on it, and gets no more from drops that fall by themselves", () => {
    const { run, page } = hall()
    play(run, {}, 900)
    expect(page.length).toBe(1)
  })

  it("gets a line from each drop that somebody knocks off the pen", () => {
    const { run, page } = hall()
    write(run)
    expect(page.length).toBe(2)
  })

  it("pays once its poem is done, and only then", () => {
    const { run, page } = hall()
    const { loot } = run.rooms[run.at]
    for (let line = 2; line <= LINES; line += 1) {
      expect(loot).toEqual([])
      write(run)
    }
    expect(page.state).toBe("done")
    const paid = loot.length
    expect(paid).toBeGreaterThan(0)
    write(run)
    expect(page.length).toBe(LINES)
    expect(loot.length).toBeLessThanOrEqual(paid)
  })

  it("gets nothing from a drop that meets the hero first", () => {
    const { run, page } = hall()
    run.hero.x = page.x
    write(run)
    expect(page.length).toBe(1)
  })
})
