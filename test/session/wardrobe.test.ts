import { beforeEach, describe, expect, it } from "vitest"
import { type Buttons, NO_BUTTONS } from "@/src/session/buttons"
import { nextPlace } from "@/src/session/feathers"
import { createGame, type Game } from "@/src/session/game"
import { wardrobePlaces } from "@/src/session/wardrobe"
import { PRICES, type Wardrobe } from "@/src/sim/gear/wardrobe"
import { createLegacy, type Legacy } from "@/src/sim/legacy"
import { createOldFamily } from "@/test/sim/family"

let saved: string | null
const storage = {
  getItem: (key: string) => (key === "legacy" ? saved : null),
  setItem: (key: string, text: string) => {
    if (key === "legacy") saved = text
  },
}
beforeEach(() => {
  saved = null
})

const wait = (game: Game, steps: number) => {
  for (let i = 0; i < steps; i += 1) game.step(NO_BUTTONS)
}
const press = (game: Game, button: keyof Buttons) => {
  while (!game.isSettled) wait(game, 1)
  game.step({ ...NO_BUTTONS, [button]: true })
  game.step(NO_BUTTONS)
}
const choose = (game: Game, what: Parameters<Game["choose"]>[0]) => {
  while (!game.isSettled) wait(game, 1)
  game.choose(what)
}

/** A family with this in its wardrobe, past the title. */
const open = (gear: Partial<Wardrobe>, more: Partial<Legacy> = {}) => {
  const fresh = createLegacy(5)
  saved = JSON.stringify({
    ...fresh,
    family: createOldFamily().family,
    ...more,
    gear: { ...fresh.gear, ...gear },
  })
  const game = createGame({ storage, seed: 5 })
  press(game, "confirm")
  return game
}
const toWardrobe = (game: Game) => {
  press(game, "confirm")
  choose(game, "wardrobe")
  press(game, "confirm")
  expect(game.screen.name).toBe("wardrobe")
}

describe("the wardrobe", () => {
  const has = { knockerCap: 1, bellBonnet: 0 }
  const prints = { knockerCap: [1, 2], bellBonnet: [0], wrongKeys: [0] }

  it("lets the castle be seen that is entered then", () => {
    const game = open({ has, prints })
    const next = game.foresee()?.castle
    toWardrobe(game)
    expect(game.foresee()?.castle).toEqual(next)
    press(game, "confirm")
    if (game.screen.name !== "run") throw new Error()
    expect(game.screen.run.castle).toEqual(next)
  })

  it("dresses who sets out", () => {
    const game = open({ has, prints })
    toWardrobe(game)
    choose(game, "knockerCap")
    press(game, "confirm")
    choose(game, "go")
    press(game, "confirm")
    if (game.screen.name !== "run") throw new Error()
    const { gear, stats, hero } = game.screen.run
    expect(gear.worn.head).toMatchObject({ piece: "knockerCap", tier: 1 })
    expect(stats.answer).toBeGreaterThan(0)
    expect(hero.health).toBe(stats.health)
  })

  it("has a piece made for gold, puts it on, and then takes it off", () => {
    const game = open({ has, prints }, { gold: PRICES[0], bosses: 1 })
    const { legacy } = game
    toWardrobe(game)
    choose(game, "wrongKeys")
    press(game, "confirm")
    expect(legacy.gear.has.wrongKeys).toBe(0)
    expect(Object.values(legacy.gear.outfit)).toContain("wrongKeys")
    expect(legacy.gold).toBe(0)
    expect(JSON.parse(saved ?? "").gear.has.wrongKeys).toBe(0)
    press(game, "confirm")
    expect(legacy.gear.outfit).toEqual({})
  })

  it("puts on what the family has, while a finer one costs too much", () => {
    const game = open({ has, prints })
    toWardrobe(game)
    choose(game, "knockerCap")
    press(game, "confirm")
    expect(game.legacy.gear.outfit.head).toBe("knockerCap")
    expect(game.legacy.gear.has.knockerCap).toBe(1)
  })

  it("opens at what there is gold for, if that is new", () => {
    const game = open({ prints: { wrongKeys: [0] } }, { gold: PRICES[0] })
    toWardrobe(game)
    expect(game.screen).toMatchObject({ chosen: "wrongKeys" })
  })

  it("is where a family is led to by its first blueprint, and only then", () => {
    const game = open({ prints: { wrongKeys: [0] } })
    press(game, "confirm")
    expect(game.screen).toMatchObject({ name: "upgrades", chosen: "wardrobe" })
    press(game, "confirm")
    choose(game, "hen")
    press(game, "confirm")
    expect(game.screen).toMatchObject({ name: "upgrades", chosen: "go" })
  })

  it("counts what can't be done, so that it can be shown", () => {
    const game = open({ has, prints })
    toWardrobe(game)
    for (const what of ["wrongKeys", "jarOfDusk", "wrongKeys"] as const) {
      choose(game, what)
      press(game, "confirm")
    }
    expect(game.screen).toMatchObject({ refusals: 3 })
  })

  it("has a weapon made for who sets out, and lets its own be taken again", () => {
    const arms = { prints: ["gong" as const], has: [], held: {} }
    const family = { arms, gold: PRICES[0] }
    const game = open({ has, prints }, family)
    toWardrobe(game)
    const page = game.screen
    if (!("heir" in page)) throw new Error()
    page.heir = { ...page.heir, hero: "bellguard" }
    for (const what of ["firstWeapon", "ownWeapon", "firstWeapon"] as const) {
      choose(game, what)
      press(game, "confirm")
      const isOwn = what === "ownWeapon"
      expect(game.legacy.arms.held.bellguard).toBe(isOwn ? undefined : "gong")
    }
    expect(game.legacy.gold).toBe(0)
    choose(game, "go")
    press(game, "confirm")
    expect(game.screen).toMatchObject({
      run: { weapon: "gong", stats: { way: "gong" } },
    })
  })

  it("leads back to the hen", () => {
    const game = open({ has, prints })
    toWardrobe(game)
    choose(game, "hen")
    press(game, "confirm")
    expect(game.screen.name).toBe("upgrades")
  })

  it("can be gone through with the arrows, from anywhere to anywhere", () => {
    const places = wardrobePlaces
    for (const start of places.keys()) {
      const seen = new Set([start])
      for (const from of seen) {
        for (const [right, down] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          seen.add(nextPlace(places, from, right, down))
        }
      }
      expect(seen.size).toBe(places.size)
    }
  })
})
