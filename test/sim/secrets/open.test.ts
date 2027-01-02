import { describe, expect, it } from "vitest"
import { openWay } from "@/src/sim/secrets/open"
import { castleWith } from "./hide"

describe("a way that comes open", () => {
  it("leads there and back, by a door for each way out", () => {
    const { run, laid } = castleWith("sealedDoor")
    openWay(run, laid)
    for (const room of [laid.room, laid.way?.to ?? 0]) {
      const { exits } = run.castle.rooms[room]
      expect(run.rooms[room].doors).toHaveLength(exits.length)
    }
  })

  it("stays shut for everybody else who has the same map", () => {
    const { run, laid } = castleWith("sealedDoor")
    const { castle } = run
    const before = structuredClone(castle)
    openWay(run, laid)
    expect(run.castle).not.toEqual(before)
    expect(castle).toEqual(before)
  })
})
