import { describe, expect, it } from "vitest"
import { atHomeOf } from "@/src/draw/entrance/family"
import { FIRST_RINGER } from "@/src/sim/firstCastle"
import { type Ancestor, createLegacy } from "@/src/sim/legacy"
import { parts } from "@/src/sim/parts"

const run = { ringer: FIRST_RINGER }
const gone = (more: Partial<Ancestor>): Ancestor => ({
  ...FIRST_RINGER,
  gold: 0,
  rooms: 1,
  hasWon: false,
  ...more,
})

describe("what the front hall shows of a family", () => {
  it("is one hat for the first ringer, no lord and an empty jar", () => {
    const { hats, lords, gold } = atHomeOf(createLegacy(1), run)
    expect(hats).toEqual([FIRST_RINGER.hero])
    expect(lords).toEqual(parts.map(() => false))
    expect(gold).toBe(0)
  })

  it("is a hat of each who didn't come back, and of nobody who did", () => {
    const family = [
      gone({ hero: "foxglove" }),
      gone({ hero: "magpie", cameHome: true }),
      gone({ hero: "miller", hasWon: true }),
      gone({ hero: "angler" }),
    ]
    const { hats } = atHomeOf({ ...createLegacy(1), family }, run)
    expect(hats).toEqual(["foxglove", "angler", FIRST_RINGER.hero])
  })

  it("is a light for each part whose lord was beaten, whichever of them it was", () => {
    const beaten = { bellChamber: 2, topDrawer: 1 }
    const { lords } = atHomeOf({ ...createLegacy(1), beaten }, run)
    expect(lords).toEqual([true, false, true, false, false])
  })

  it("is more gold in the jar the more there is, and never too much", () => {
    const fillOf = (gold: number) =>
      atHomeOf({ ...createLegacy(1), gold }, run).gold
    expect(fillOf(60)).toBeGreaterThan(0.1)
    expect(fillOf(600)).toBeGreaterThan(fillOf(60))
    expect(fillOf(1e9)).toBe(1)
  })
})
