import { describe, expect, it } from "vitest"
import type { FurnitureName } from "@/src/sim/furniture"
import { askedOf } from "@/src/sim/stepFurniture"
import type { Run } from "@/src/sim/state"
import { play, playUntil } from "../play"
import { pieceOf, roomWith, strikeAt } from "./roomWith"

/* Whatever glints is to be struck now, and a blow at it does something. */

const inRoom = (kind: FurnitureName) =>
  roomWith(kind, { 1: "@", 14: "1", 15: "#".repeat(30) }, 17)
const asked = (run: Run) => askedOf(pieceOf(run), run)

describe("a great thing", () => {
  it.each<FurnitureName>([
    "bedWheel",
    "cannon",
    "cauldron",
    "fuse",
    "saw",
    "thimbles",
    "toad",
    "weatherPair",
    "zip",
  ])(
    "asks for no blow while it is busy, and then for one again: %s",
    (kind) => {
      const run = inRoom(kind)
      run.hero.safeSteps = 1e5
      expect(asked(run).length).toBeGreaterThan(0)
      strikeAt(run)
      play(run, {}, 1)
      expect(asked(run)).toEqual([])
      playUntil(run, () => asked(run).length > 0, {}, 2000)
    },
  )

  it("asks to be pulled back once the saw is at the end of its stroke", () => {
    const run = inRoom("saw")
    run.hero.facing = 1
    strikeAt(run)
    playUntil(run, () => pieceOf(run).vx === 0)
    const parts = asked(run)
    expect(parts).toHaveLength(1)
    // From the right, as only a blow to the left moves it.
    expect(parts[0].left).toBeGreaterThan(pieceOf(run).x)
  })

  it("asks no more once what hid in the pan has come out", () => {
    const run = inRoom("pan")
    expect(asked(run)).toHaveLength(1)
    strikeAt(run)
    expect(asked(run)).toEqual([])
  })
})
