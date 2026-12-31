import { describe, expect, it } from "vitest"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { play, runIn } from "../play"
import { trapIn } from "./stage"

const HALL = `
################################
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#..............................#
#.@....$.*.....................#
################################
################################
`
const dare = () =>
  runIn(HALL, {
    traps: [
      {
        kind: "toaster",
        column: 18,
        row: 11,
        columns: 3,
        rows: 5,
        isDare: true,
      },
    ],
  })

/** Stands by the prop on this side of it, and hits it until it is gone. */
const breakOpen = (run: Run, kind: "chest" | "trove") => {
  const { props } = run.rooms[run.at]
  const prop = props.find((one) => one.kind === kind)!
  for (let i = 0; i < 12; i += 1) {
    if (!run.rooms[run.at].props.includes(prop)) return
    Object.assign(run.hero, { x: prop.x - CELL, facing: 1 })
    play(run, { attack: true }, 40)
    play(run, {}, 20)
  }
}
describe("a dare", () => {
  it("lets its traps sleep, whatever else is taken", () => {
    const run = dare()
    breakOpen(run, "chest")
    expect(run.rooms[run.at].props).toHaveLength(1)
    for (let i = 0; i < 400; i += 1) {
      play(run, {}, 1)
      expect(trapIn(run).mood).toBe("idle")
    }
    expect(trapIn(run).isAsleep).toBe(true)
  })

  it("wakes them when the trove is taken, and it is worth that", () => {
    const run = dare()
    breakOpen(run, "chest")
    const { gold } = run
    const before = gold + run.rooms[run.at].loot.length
    breakOpen(run, "trove")
    expect(trapIn(run).isAsleep).toBe(false)
    play(run, { right: true }, 60)
    expect(run.gold).toBeGreaterThan(before)
    const moods = new Set<string>()
    for (let i = 0; i < 400; i += 1) {
      play(run, {}, 1)
      moods.add(trapIn(run).mood)
    }
    expect(moods).toContain("strike")
  })

  it("has a bundle of finds for who takes it, wherever it is", () => {
    const run = dare()
    breakOpen(run, "chest")
    expect(run.finds.bundles).toHaveLength(0)
    breakOpen(run, "trove")
    expect(run.finds.bundles).toHaveLength(1)
  })

  it("is over after a while", () => {
    const run = dare()
    breakOpen(run, "trove")
    Object.assign(run.hero, { x: 3 * CELL })
    play(run, {}, 1200)
    for (let i = 0; i < 400; i += 1) {
      play(run, {}, 1)
      expect(trapIn(run).mood).toBe("idle")
    }
  })
})
