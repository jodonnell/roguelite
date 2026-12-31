import { describe, expect, it } from "vitest"
import { startRun } from "@/src/sim/run"
import { statsOf } from "@/src/sim/heirs"
import type { Run } from "@/src/sim/state"
import { hearBought } from "@/src/sim/tricks/bought"
import { play } from "@/test/sim/play"
import { doneBy, foesOf, wearing } from "@/test/sim/tricks/wearing"

const cast = (run: Run) => {
  const { x, y } = run.hero
  run.events = [
    { type: "spell", spell: "paperDart", deed: "cast", x, y, reach: 0 },
  ]
  hearBought(run)
}

describe("the lost property box", () => {
  const start = (level: number) => {
    const heir = {
      name: "Wren",
      hero: "bellguard",
      quirk: "storyteller",
    } as const
    const levels = { lostProperty: level }
    return startRun({
      random: 4,
      color: 0,
      heir,
      levels,
      stats: statsOf(heir, levels),
    })
  }

  it("has a bundle wait where the run begins", () => {
    const here = (run: Run) =>
      run.finds.bundles.filter(({ room }) => room === run.at)
    expect(here(start(0))).toHaveLength(0)
    const [one] = here(start(1))
    const [two] = here(start(2))
    expect(two.picks).toBeGreaterThan(one.picks ?? 1)
  })
})

describe("inky fingers", () => {
  const swing = (level: number, isInky = true) => {
    const run = wearing("inkFingers", { level, floor: "#.@.......c....#" })
    foesOf(run)[0].health = 10_000
    if (isInky) cast(run)
    const before = run.shots.filter(({ look }) => look === "blot").length
    play(run, { attack: true }, 1)
    const events = play(run, {}, 25)
    const blots = run.shots.filter(({ look }) => look === "blot")
    return {
      flicks: doneBy(events, "inkFingers"),
      blots: blots.length - before,
    }
  }

  it("throws ink with each swing after a spell", () => {
    expect(swing(1, false).flicks).toEqual([])
    expect(swing(1).flicks).toEqual(["flicks"])
    expect(swing(2).blots).toBeGreaterThan(swing(1).blots)
  })
})

describe("read aloud", () => {
  const answers = (level: number, casts: number) => {
    const run = wearing("readAloud", { level, floor: "#.@.......c....#" })
    let count = 0
    for (let i = 0; i < casts; i += 1) {
      cast(run)
      const events = play(run, {}, 40)
      count += doneBy(events, "readAloud").filter((x) => x === "answers").length
    }
    return count
  }

  it("answers every third spell with another, and more often at each level", () => {
    expect(answers(1, 2)).toBe(0)
    expect(answers(1, 3)).toBe(1)
    expect(answers(2, 2)).toBe(1)
    expect(answers(3, 1)).toBe(1)
  })

  it("doesn't answer its own answer", () => {
    const run = wearing("readAloud", { level: 3, floor: "#.@.......c....#" })
    cast(run)
    const all = doneBy(play(run, {}, 300), "readAloud")
    expect(all.filter((what) => what === "answers")).toHaveLength(1)
  })
})
