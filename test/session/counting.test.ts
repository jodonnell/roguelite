import { NO_BUTTONS } from "@/src/session/buttons"
import { createCounting, isToBeCounted } from "@/src/session/counting"
import type { Screen } from "@/src/session/game"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { Run } from "@/src/sim/state"
import { newRun } from "../sim/play"

const foxglove = (): Run =>
  newRun({ heir: { name: "Odalys", hero: "foxglove", quirk: "ownCloud" } })

const setup = (isCounted = true, texts = new Map<string, string>()) => {
  const names: string[] = []
  const comfort = { isCounted }
  const day = { now: "2031-04-09" }
  const counting = createCounting({
    comfort,
    storage: {
      getItem: (key) => texts.get(key) ?? null,
      setItem: (key, text) => void texts.set(key, text),
    },
    today: () => day.now,
    send: (one) => names.push(one),
  })
  const step = (run: Run) => {
    playFor(run, 0.05)
  }
  /** For so many seconds, in which keys are pressed now and then. */
  const playFor = (
    run: Run,
    seconds: number,
    { isPaused = false, goes = true } = {},
  ) => {
    const screen: Screen = { name: "run", run, isPaused, bought: [] }
    const going = { ...NO_BUTTONS, right: goes }
    for (let i = 0; i < seconds * STEPS_PER_SECOND; i += 1) {
      counting.step({ screen }, i % 60 < 10 ? going : NO_BUTTONS)
    }
  }
  return { names, step, playFor, day }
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

  it("counts for how long it is played, as soon as somebody got so far", () => {
    const { names, playFor } = setup()
    playFor(newRun(), 70)
    playFor(newRun(), 120)
    expect(names.filter((name) => name.startsWith("played"))).toEqual([
      "played/20-seconds",
      "played/1-minute",
      "played/3-minutes",
    ])
  })

  it("doesn't count a pause, or somebody who has gone away", () => {
    const { names, playFor } = setup()
    const run = newRun()
    playFor(run, 15)
    playFor(run, 300, { isPaused: true })
    expect(names.join()).not.toContain("played")
    playFor(run, 300, { goes: false })
    expect(names.join()).not.toContain("played/1-minute")
  })

  it("goes on counting every two hours, however long it is played", () => {
    const { names, playFor } = setup()
    playFor(newRun(), 6.1 * 60 * 60)
    expect(names.slice(-4)).toEqual([
      "played/1-hour",
      "played/2-hours",
      "played/4-hours",
      "played/6-hours",
    ])
  })

  it("counts no time for a run that is begun and left open", () => {
    const { names, playFor } = setup()
    playFor(newRun(), 2)
    playFor(newRun(), 2 * 60 * 60, { goes: false })
    expect(names.join()).not.toContain("played")
  })

  it("counts who comes back on another day, once a day", () => {
    const texts = new Map<string, string>()
    setup(true, texts).step(newRun())
    setup(true, texts).step(newRun())
    const { names, step, day } = setup(true, texts)
    day.now = "2031-04-11"
    step(newRun())
    expect(names).toContain("back-on/day-2")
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
