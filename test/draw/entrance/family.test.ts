import { describe, expect, it } from "vitest"
import { atHomeOf } from "@/src/draw/entrance/family"
import { FIRST_HEIR } from "@/src/sim/firstCastle"
import { type Ancestor, createLegacy } from "@/src/sim/legacy"
import { parts } from "@/src/sim/parts"

const gone = (more: Partial<Ancestor>): Ancestor => ({
  ...FIRST_HEIR,
  gold: 0,
  rooms: 1,
  hasWon: false,
  ...more,
})

describe("what the front hall shows of a family", () => {
  it("is no hat for the first ringer, no lord and an empty jar", () => {
    const { hooks, lords, gold } = atHomeOf(createLegacy(1))
    expect(hooks).toEqual([])
    expect(lords).toEqual(parts.map(() => false))
    expect(gold).toBe(0)
  })

  it("is a hook of each who didn't come back, and of nobody who did", () => {
    const family = [
      gone({ hero: "foxglove" }),
      gone({ hero: "magpie", cameHome: true }),
      gone({ hero: "miller", hasWon: true }),
      gone({ hero: "angler" }),
    ]
    const { hooks } = atHomeOf({ ...createLegacy(1), family })
    expect(hooks.map(({ hero }) => hero)).toEqual(["foxglove", "angler"])
    expect(hooks.some(({ isBack }) => isBack)).toBe(false)
  })

  it("is the hat itself once somebody has fetched it", () => {
    const family = [
      gone({ name: "Ada Lark", hero: "foxglove" }),
      gone({ name: "Otto Finch", hero: "angler", hats: ["Ada Lark"] }),
    ]
    const { hooks } = atHomeOf({ ...createLegacy(1), family })
    expect(hooks).toEqual([
      { hero: "foxglove", isBack: true, isNew: true },
      { hero: "angler", isBack: false, isNew: false },
    ])
  })

  it("is a light for each part whose lord was beaten, whichever of them it was", () => {
    const beaten = { bellChamber: 2, topDrawer: 1 }
    const { lords } = atHomeOf({ ...createLegacy(1), beaten })
    expect(lords).toEqual([true, false, true, false, false])
  })

  it("is more gold in the jar the more there is, and never too much", () => {
    const fillOf = (gold: number) => atHomeOf({ ...createLegacy(1), gold }).gold
    expect(fillOf(60)).toBeGreaterThan(0.1)
    expect(fillOf(600)).toBeGreaterThan(fillOf(60))
    expect(fillOf(1e9)).toBe(1)
  })
})
