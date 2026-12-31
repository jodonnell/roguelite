import { describe, expect, it } from "vitest"
import { quirks } from "@/src/sim/quirks"
import { play } from "../play"
import { runWith } from "./odd"

describe("someone who always knocks", () => {
  it("has the foes of a room wonder for a while", () => {
    const run = runWith("knocksFirst")
    const [foe] = run.rooms[run.at].foes
    const { x } = foe
    run.events = [{ type: "room", x: 0, y: 0 }]
    quirks.knocksFirst.react?.(run)
    expect(run.events.at(-1)?.type).toBe("politeKnock")
    play(run, {}, 60)
    expect(foe.x).toBe(x)
    expect(foe.moodSteps).toBe(0)
    play(run, {}, 200)
    expect(foe.x).not.toBe(x)
  })

  it("does so only as it comes in", () => {
    const run = runWith("knocksFirst")
    const events = play(run, {}, 60)
    expect(events.some(({ type }) => type === "politeKnock")).toBe(false)
  })
})
