import { createCounting, isToBeCounted } from "@/src/session/counting"
import type { Screen } from "@/src/session/game"
import type { Run } from "@/src/sim/state"
import { newRun } from "../sim/play"

const foxglove = (): Run =>
  newRun({ heir: { name: "Odalys", hero: "foxglove", quirk: "ownCloud" } })

const setup = (isCounted = true) => {
  const names: string[] = []
  const comfort = { isCounted }
  const counting = createCounting({ comfort, send: (one) => names.push(one) })
  const step = (run: Run) => {
    const screen: Screen = { name: "run", run, isPaused: false, bought: [] }
    for (let i = 0; i < 3; i += 1) counting.step({ screen })
  }
  return { names, step, comfort }
}

describe("counting how the game is played", () => {
  it("counts each run once, with its hero, its end and what felled it", () => {
    const { names, step } = setup()
    const run = foxglove()
    step(run)
    expect(names).toEqual(["run/foxglove"])
    run.ending = "fallen"
    run.felledBy = { type: "foe", kind: "candleback", isChampion: false }
    step(run)
    expect(names.slice(1)).toEqual(["end/fallen/part-1", "fell-to/candleback"])
  })

  it("counts the next part of a run as no run of its own", () => {
    const { names, step } = setup()
    step(foxglove())
    step({ ...foxglove(), part: 1 })
    expect(names).toEqual(["run/foxglove", "reached/part-2"])
  })

  it("tells a run that is gone on with from a new one", () => {
    const { names, step } = setup()
    step({ ...foxglove(), step: 900 })
    expect(names).toEqual(["goes-on/foxglove"])
  })

  it("counts how many runs somebody plays in one visit", () => {
    const { names, step } = setup()
    for (let i = 0; i < 3; i += 1) step(newRun())
    expect(names).toContain("visit/2-runs")
    expect(names).toContain("visit/3-runs")
  })

  it("sends nothing if the player doesn't want it", () => {
    const { names, step } = setup(false)
    const run = newRun()
    step(run)
    run.ending = "home"
    step(run)
    expect(names).toEqual([])
  })

  it("counts only on the page that others play on", () => {
    const at = (url: string) =>
      isToBeCounted(new URL(url) as unknown as Location)
    expect(at("https://somebody.github.io/roguelite/")).toBe(true)
    expect(at("https://somebody.github.io/roguelite/?debug&seed=5")).toBe(false)
    expect(at("http://localhost:5180/")).toBe(false)
  })
})
