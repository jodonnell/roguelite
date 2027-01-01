import { describe, expect, it } from "vitest"
import { GIANT_WARNING } from "@/src/sim/quirks/giantSteps"
import type { Run } from "@/src/sim/state"
import { newRun, play, playUntil } from "../play"
import { calmFoe, runWith } from "./odd"

describe("who walks like a giant", () => {
  const giant = () => {
    const run = runWith("giantSteps")
    const foe = calmFoe(run)
    foe.health = 1000
    play(run, {}, 5)
    return { run, foe }
  }
  /** Jumps, and stops in the step in which it comes down. */
  const jump = (run: Run) => {
    play(run, { jump: true }, 1)
    return playUntil(run, ({ events }) =>
      events.some(({ type }) => type === "land"),
    )
  }

  it("is heard with every step", () => {
    const { run } = giant()
    const events = play(run, { right: true }, 80)
    const steps = events.filter(({ type }) => type === "tramp")
    expect(steps.length).toBeGreaterThan(2)
  })

  it("has foes nearby hop as it lands, and forget what they were up to", () => {
    const { run, foe } = giant()
    foe.x = run.hero.x + 220
    const events = jump(run)
    expect(events.some(({ type }) => type === "quake")).toBe(true)
    expect(foe.vy).toBeLessThan(0)
    expect(foe.stunSteps).toBeGreaterThan(0)
  })

  it("doesn't shake those far away", () => {
    const { run, foe } = giant()
    foe.x = run.hero.x + 700
    jump(run)
    expect(foe.vy).toBeGreaterThanOrEqual(0)
    expect(foe.stunSteps).toBe(0)
  })

  it("can't keep a foe in the air for ever", () => {
    const { run, foe } = giant()
    foe.x = run.hero.x + 220
    jump(run)
    playUntil(run, () => foe.isGrounded && foe.stunSteps === 0)
    jump(run)
    expect(foe.stunSteps).toBe(0)
  })

  it("has a stone fall where it landed, after a warning", () => {
    const { run } = giant()
    const { health } = run.hero
    jump(run)
    expect(run.odd.stones?.length).toBe(1)
    play(run, {}, GIANT_WARNING - 1)
    expect(run.hero.health).toBe(health)
    playUntil(run, ({ hero }) => hero.health < health, {}, 90)
  })

  it("has none fall where there is no foe to hit", () => {
    const { run } = giant()
    run.rooms[run.at].foes = []
    const events = jump(run)
    expect(events.some(({ type }) => type === "quake")).toBe(true)
    expect(run.odd.stones).toEqual([])
  })

  it("isn't hit while it stands where its run begins", () => {
    const heir = { name: "Wren", hero: "magpie", quirk: "giantSteps" } as const
    const run = newRun({ heir, isNew: true })
    for (const foe of run.rooms[run.at].foes) foe.moodSteps = -100_000
    expect(run.rooms[run.at].foes).not.toEqual([])
    const { health } = run.hero
    const events = play(run, {}, GIANT_WARNING * 4)
    expect(events.some(({ type }) => type === "land")).toBe(true)
    expect(run.hero.health).toBe(health)
  })

  it("goes unhurt if it walks on, and hits who stands there then", () => {
    const { run, foe } = giant()
    const { health } = run.hero
    jump(run)
    const [stone] = run.odd.stones ?? []
    play(run, { left: true }, 40)
    foe.x = stone.x
    playUntil(run, ({ odd }) => odd.stones?.length === 0)
    expect(foe.health).toBeLessThan(1000)
    expect(run.hero.health).toBe(health)
  })
})
