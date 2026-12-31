import { describe, expect, it } from "vitest"
import type { Run } from "@/src/sim/state"
import { launch } from "@/src/sim/shots"
import { play, playUntil } from "../play"
import { calmFoe, runWith } from "./odd"

describe("who was never quite rinsed", () => {
  const soapy = () => {
    const run = runWith("neverRinsed")
    calmFoe(run)
    play(run, {}, 5)
    return run
  }
  const swing = (run: Run) =>
    play(run, { attack: true }, 1).concat(play(run, {}, 45))
  const throwAt = (run: Run, look: "blot" | "gust") => {
    const bubble = run.odd.bubbles?.[0]
    if (!bubble) throw new Error("There is no bubble")
    launch(run, {
      look,
      damage: 9,
      gravity: 0,
      size: 20,
      x: bubble.x,
      y: bubble.y + 10,
      vx: 0,
      vy: 0,
    })
  }

  it("blows bubbles with every swing, but never too many", () => {
    const run = soapy()
    swing(run)
    const { length } = run.odd.bubbles ?? []
    expect(length).toBeGreaterThan(1)
    for (let i = 0; i < 12; i += 1) swing(run)
    expect(run.odd.bubbles?.length).toBeLessThan(length * 12)
  })

  it("has a small shot caught in a bubble, which carries it off", () => {
    const run = soapy()
    swing(run)
    const { health } = run.hero
    throwAt(run, "blot")
    const events = play(run, {}, 2)
    expect(events.some(({ type }) => type === "caught")).toBe(true)
    expect(run.shots).toEqual([])
    const holding = run.odd.bubbles?.find(({ holds }) => holds)
    const from = holding?.y ?? 0
    play(run, {}, 30)
    expect(holding?.y).toBeLessThan(from)
    expect(run.hero.health).toBe(health)
  })

  it("has no bubble for what no blade can cut", () => {
    const run = soapy()
    swing(run)
    throwAt(run, "gust")
    play(run, {}, 1)
    expect(run.shots.length).toBe(1)
  })

  it("has its bubbles burst after a while", () => {
    const run = soapy()
    swing(run)
    playUntil(run, ({ odd }) => odd.bubbles?.length === 0)
  })
})
