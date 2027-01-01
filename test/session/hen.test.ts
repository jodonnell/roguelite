import { beforeEach, describe, expect, it } from "vitest"
import { createGame, type Game } from "@/src/session/game"
import { affordable, costOf, createLegacy, type Legacy } from "@/src/sim/legacy"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import { heroOf } from "@/src/sim/upgrades/tree"
import type { Upgrade } from "@/src/sim/upgrades/upgrade"
import type { SaveStorage } from "@/src/session/save"
import { createOldFamily } from "@/test/sim/family"
import { fakeStorage } from "./fakeStorage"
import { choose, press } from "./playing"

let storage: SaveStorage
beforeEach(() => {
  storage = fakeStorage()
})

/** The page of the hen, for a family that is there again. */
const atHen = (gold: number, more: Partial<Legacy> = {}) => {
  const legacy = {
    ...createLegacy(5),
    family: createOldFamily().family,
    levels: { cloudBoots: 1 },
    gold,
    ...more,
  }
  storage.setItem("legacy", JSON.stringify(legacy))
  const game = createGame({ storage, seed: 5 })
  press(game, "confirm")
  press(game, "confirm")
  return game
}
const chosenOn = ({ screen }: Game) => {
  if (screen.name !== "upgrades") throw new Error(`On the ${screen.name}`)
  return screen.chosen
}
const upgradeOf = (name: UpgradeName): Upgrade => upgrades[name]
/** Enough for some of it, but not for all. */
const SOME = 250

describe("the page of the hen", () => {
  it("opens on the way in if nothing can be paid for", () => {
    expect(chosenOn(atHen(0))).toBe("go")
  })

  it("opens on a feather that can be paid for", () => {
    const game = atHen(SOME)
    const chosen = chosenOn(game)
    expect(affordable(game.legacy)).toContain(chosen)
  })

  it("opens on the dearest that this ringer will feel", () => {
    const game = atHen(100_000)
    const { screen, legacy } = game
    if (screen.name !== "upgrades") throw new Error()
    const chosen = screen.chosen as UpgradeName
    const isFelt = (name: UpgradeName) =>
      !upgradeOf(name).hatches &&
      upgradeOf(name).levels !== Infinity &&
      upgradeOf(name).branch !== "gold" &&
      [null, screen.ringer.hero].includes(heroOf(name))
    expect(isFelt(chosen)).toBe(true)
    const costs = affordable(legacy)
      .filter(isFelt)
      .map((name) => costOf(legacy, name) ?? 0)
    expect(costOf(legacy, chosen)).toBe(Math.max(...costs))
  })

  it("never lets Enter go past what can be paid for", () => {
    const game = atHen(SOME)
    for (let i = 0; i < 100 && game.screen.name === "upgrades"; i += 1) {
      const isLeft = affordable(game.legacy).length > 0
      expect(chosenOn(game) === "go").toBe(!isLeft)
      press(game, "confirm")
    }
    expect(game.screen.name).toBe("run")
    expect(game.legacy.gold).toBeLessThan(SOME)
  })

  it("stays on a feather that can be paid for once more", () => {
    const game = atHen(100_000)
    choose(game, "porridge")
    press(game, "confirm")
    expect(chosenOn(game)).toBe("porridge")
  })

  it("is left with one key more by who wants to keep the gold", () => {
    const game = atHen(SOME)
    press(game, "pause")
    expect(chosenOn(game)).toBe("go")
    press(game, "confirm")
    expect(game.screen.name).toBe("run")
    expect(game.legacy.gold).toBe(SOME)
  })

  it("opens on what was chosen last, if that can be paid for", () => {
    const game = atHen(100_000)
    const others = affordable(game.legacy).filter(
      (name) => name !== chosenOn(game),
    )
    for (const name of others.slice(0, 3)) {
      choose(game, name)
      choose(game, "gate")
      choose(game, "go")
      goBack(game)
      expect(chosenOn(game)).toBe(name)
    }
  })

  it("is come back to from a first look at the blueprints", () => {
    const fresh = createLegacy(5)
    const prints = { wrongKeys: [0] }
    const game = atHen(60, { gear: { ...fresh.gear, prints } })
    expect(affordable(game.legacy)).not.toEqual([])
    expect(chosenOn(game)).toBe("wardrobe")
    press(game, "confirm")
    expect(game.screen.name).toBe("wardrobe")
    press(game, "confirm")
    expect(affordable(game.legacy)).toContain(chosenOn(game))
  })
})

/** Through the door of the gate and back, as that opens the page anew. */
const goBack = (game: Game) => {
  game.legacy.bosses = 1
  choose(game, "gate")
  press(game, "confirm")
  expect(game.screen.name).toBe("gate")
  press(game, "pause")
}
