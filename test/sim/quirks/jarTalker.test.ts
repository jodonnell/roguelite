import { describe, expect, it } from "vitest"
import type { PropName } from "@/src/sim/props"
import { play, playUntil } from "../play"
import { calmFoe, goldAround, runWith } from "./odd"

describe("someone who talks with jars", () => {
  const beside = (kind: PropName) => {
    const run = runWith("jarTalker")
    calmFoe(run)
    const { x, y } = run.hero
    run.rooms[run.at].props = [{ kind, id: 70, x: x + 80, y, hits: 1 }]
    return run
  }
  const isGone = (run: ReturnType<typeof beside>) =>
    run.rooms[run.at].props.length === 0

  it.each(["jar", "chest"] as const)(
    "gets more out of a %s by asking than by hitting it",
    (kind) => {
      const hit = beside(kind)
      play(hit, { attack: true }, 1)
      playUntil(hit, isGone)
      const asked = beside(kind)
      const events = playUntil(asked, isGone)
      expect(events[0].type).toBe("chat")
      expect(goldAround(asked)).toBeGreaterThan(goldAround(hit))
    },
  )

  it.each(["hoard", "trove"] as const)("finds no ear in a %s", (kind) => {
    const run = beside(kind)
    const events = play(run, {}, 300)
    expect(isGone(run)).toBe(false)
    expect(events?.map?.(({ type }) => type) ?? []).not.toContain("chat")
  })

  it("has to stay until it is persuaded", () => {
    const run = beside("jar")
    play(run, {}, 20)
    play(run, { left: true }, 40)
    play(run, {}, 200)
    expect(isGone(run)).toBe(false)
  })
})
