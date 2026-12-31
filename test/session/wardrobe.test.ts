import { beforeEach, describe, expect, it } from "vitest"
import { type Buttons, NO_BUTTONS } from "@/src/session/buttons"
import { nextPlace } from "@/src/session/feathers"
import { createGame, type Game, MELT_STEPS } from "@/src/session/game"
import { wardrobePlaces } from "@/src/session/wardrobe"
import type { Item } from "@/src/sim/gear"
import { MATERIALS } from "@/src/sim/gear/materials"
import type { Wardrobe } from "@/src/sim/gear/wardrobe"
import { createLegacy, type Legacy } from "@/src/sim/legacy"
import { createOldFamily } from "@/test/sim/family"

let saved: string | null
const storage = {
  getItem: () => saved,
  setItem: (_: string, text: string) => {
    saved = text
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
  press(game, "confirm")
  expect(game.screen.name).toBe("wardrobe")
}
const plenty = Object.fromEntries(
  MATERIALS.map((one) => [one, 500]),
) as Wardrobe["materials"]
const found: Item[] = [
  { piece: "knockerCap", tier: 0 },
  { piece: "quoitCuff", tier: 2 },
  { piece: "mothCoat", tier: 1 },
]

describe("what an heir has brought", () => {
  it("is chosen from before anybody else sets out", () => {
    const game = open({ brought: found, picks: 1, known: ["lastFair"] })
    // The finest is pointed at first.
    expect(game.screen).toMatchObject({ name: "keep", chosen: 1 })
    press(game, "right")
    press(game, "confirm")
    expect(game.legacy.gear.has).toEqual({ mothCoat: 1 })
    expect(game.screen.name).toBe("keep")
    wait(game, MELT_STEPS)
    expect(game.screen.name).toBe("heirs")
  })

  it("is as many pieces as may be kept, and one can think again", () => {
    const game = open({ brought: found, picks: 2 })
    press(game, "confirm")
    choose(game, 1)
    press(game, "confirm")
    expect(game.screen).toMatchObject({ kept: [] })
    choose(game, 0)
    press(game, "confirm")
    choose(game, 2)
    press(game, "confirm")
    expect(game.legacy.gear.has).toEqual({ knockerCap: 0, mothCoat: 1 })
    // Whoever is in a hurry doesn't see the rest melt.
    press(game, "confirm")
    expect(game.screen.name).toBe("heirs")
  })

  it("is all kept by who only ever presses yes", () => {
    const game = open({ brought: found, picks: 2 })
    press(game, "confirm")
    expect(game.screen).toMatchObject({ name: "keep", chosen: 2 })
    press(game, "confirm")
    expect(Object.keys(game.legacy.gear.has)).toHaveLength(2)
  })

  it("is asked about only if there is something to choose", () => {
    const two = found.slice(0, 2)
    const game = open({ brought: two, picks: 2 })
    expect(game.screen.name).toBe("heirs")
    expect(game.legacy.gear.has).toEqual({ knockerCap: 0, quoitCuff: 2 })
    expect(JSON.parse(saved ?? "").gear.brought).toEqual([])
    // What the family has as good is only good for the pot.
    const other = open({ brought: two, picks: 1, has: { quoitCuff: 2 } })
    expect(other.screen.name).toBe("heirs")
    expect(other.legacy.gear.has).toEqual({ knockerCap: 0, quoitCuff: 2 })
  })

  it("is still there if the page was closed before", () => {
    open({ brought: found, picks: 1 })
    const game = createGame({ storage, seed: 5 })
    press(game, "confirm")
    expect(game.screen.name).toBe("keep")
    press(game, "confirm")
    const after = createGame({ storage, seed: 5 })
    press(after, "confirm")
    expect(after.screen.name).toBe("heirs")
    expect(after.legacy.gear.has).toEqual({ quoitCuff: 2 })
  })
})

describe("the wardrobe", () => {
  const has = { knockerCap: 1, bellBonnet: 0 }
  const known: Wardrobe["known"] = ["nightPorter", "sundayBell"]

  it("is passed by while there is nothing in it", () => {
    const game = open({})
    press(game, "confirm")
    press(game, "confirm")
    expect(game.screen.name).toBe("run")
  })

  it("lets the castle be seen that is entered then", () => {
    const game = open({ has, known })
    const next = game.foresee()?.castle
    toWardrobe(game)
    expect(game.foresee()?.castle).toEqual(next)
    press(game, "confirm")
    if (game.screen.name !== "run") throw new Error()
    expect(game.screen.run.castle).toEqual(next)
  })

  it("dresses who sets out", () => {
    const game = open({ has, known })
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

  it("makes what is missing with a yes, and finer what is there", () => {
    const game = open(
      { has, known, materials: plenty },
      { gold: 1000, bosses: 1 },
    )
    toWardrobe(game)
    choose(game, "wrongKeys")
    press(game, "confirm")
    expect(game.legacy.gear.has.wrongKeys).toBe(0)
    choose(game, "knockerCap")
    press(game, "attack")
    expect(game.legacy.gear.has.knockerCap).toBe(2)
    expect(game.legacy.gear.outfit.head).toBeUndefined()
    expect(JSON.parse(saved ?? "").gear.has.knockerCap).toBe(2)
  })

  it("counts what can't be done, so that it can be shown", () => {
    const game = open({ has, known })
    toWardrobe(game)
    for (const what of ["wrongKeys", "peg", "jarOfDusk"] as const) {
      choose(game, what)
      press(game, "confirm")
    }
    expect(game.screen).toMatchObject({ refusals: 3 })
  })

  it("leads back to the hen", () => {
    const game = open({ has, known })
    toWardrobe(game)
    choose(game, "hen")
    press(game, "confirm")
    expect(game.screen.name).toBe("upgrades")
  })

  it("can be gone through with the arrows, from anywhere to anywhere", () => {
    const places = wardrobePlaces(2)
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
