import { beforeEach, describe, expect, it } from "vitest"
import { type Buttons, NO_BUTTONS } from "@/src/session/buttons"
import { createGame, type Game } from "@/src/session/game"
import { hurtHero } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { upgrades } from "@/src/sim/upgrades"

let saved: string | null
const storage = {
  getItem: () => saved,
  setItem: (_: string, text: string) => {
    saved = text
  },
}
const openGame = () => createGame({ storage, seed: 5 })

const wait = (game: Game, steps: number) => {
  for (let i = 0; i < steps; i += 1) game.step(NO_BUTTONS)
}
/** Lets the screen settle, then presses a button once. */
const press = (game: Game, button: keyof Buttons) => {
  wait(game, 60)
  game.step({ ...NO_BUTTONS, [button]: true })
  game.step(NO_BUTTONS)
}
/** A game that is past its title. */
const newGame = () => {
  const game = openGame()
  press(game, "confirm")
  return game
}
const runOf = ({ screen }: Game): Run => {
  if (screen.name !== "run") throw new Error(`On the screen ${screen.name}`)
  return screen.run
}
const toRun = (game: Game) => {
  press(game, "confirm")
  expect(game.screen.name).toBe("upgrades")
  press(game, "confirm")
  return runOf(game)
}
const die = (game: Game) => {
  const run = runOf(game)
  run.hero.safeSteps = 0
  hurtHero(run, 10_000, 0)
  for (let i = 0; i < 600 && game.screen.name === "run"; i += 1) wait(game, 1)
  expect(game.screen.name).toBe("summary")
}

beforeEach(() => {
  saved = null
})

describe("the way through the game", () => {
  it("begins with the title, and any button leads on", () => {
    for (const button of ["confirm", "jump", "right", "pause"] as const) {
      const game = openGame()
      wait(game, 60)
      expect(game.screen.name).toBe("title")
      press(game, button)
      expect(game.screen.name).toBe("heirs")
    }
  })

  it("lets the volume be changed on the title", () => {
    const game = openGame()
    for (const button of ["mute", "louder", "quieter"] as const) {
      press(game, button)
    }
    expect(game.screen.name).toBe("title")
  })

  it("goes from the heirs to the upgrades to a run, and round again", () => {
    const game = newGame()
    expect(game.screen.name).toBe("heirs")
    toRun(game)
    die(game)
    press(game, "confirm")
    expect(game.screen.name).toBe("heirs")
  })

  it("plays the heir that was chosen", () => {
    const game = newGame()
    if (game.screen.name !== "heirs") throw new Error()
    const second = game.screen.heirs[1]
    press(game, "right")
    expect(toRun(game).heir).toEqual(second)
  })

  it("lets a mouse choose what it points at", () => {
    const game = newGame()
    game.choose(2)
    expect(game.screen).toMatchObject({ name: "heirs", chosen: 2 })
    press(game, "confirm")
    game.choose("whetstone")
    expect(game.screen).toMatchObject({ chosen: "whetstone" })
    // What belongs to another page is not chosen on this one.
    game.choose(1)
    expect(game.screen).toMatchObject({ chosen: "whetstone" })
  })

  it("keeps the gold of an heir that fell, to spend on an upgrade", () => {
    const game = newGame()
    toRun(game).gold = 100
    die(game)
    expect(game.legacy.gold).toBe(100)
    press(game, "confirm")
    press(game, "confirm")
    if (game.screen.name !== "upgrades") throw new Error()
    game.choose("porridge")
    press(game, "confirm")
    expect(game.legacy.levels.porridge).toBe(1)
    expect(game.legacy.gold).toBeLessThan(100)
  })

  it("gets to every upgrade with the arrows, and back to the way out", () => {
    const game = newGame()
    press(game, "confirm")
    const chosen = () =>
      game.screen.name === "upgrades" ? game.screen.chosen : null
    const seen = new Set([chosen()])
    // Wherever it gets to, it looks from there in all four directions.
    for (const from of seen) {
      for (const way of ["up", "down", "left", "right"] as const) {
        if (from) game.choose(from)
        press(game, way)
        seen.add(chosen())
      }
    }
    expect(seen).toEqual(new Set(["go", ...Object.keys(upgrades)]))
  })

  it("counts how often an upgrade was too dear, so that it can be shown", () => {
    const game = newGame()
    press(game, "confirm")
    game.choose("whetstone")
    expect(game.screen).toMatchObject({ refusals: 0 })
    press(game, "confirm")
    press(game, "confirm")
    expect(game.screen).toMatchObject({ refusals: 2 })
  })

  it("stands still while it is paused", () => {
    const game = newGame()
    const run = toRun(game)
    press(game, "pause")
    const { step } = run
    wait(game, 30)
    expect(run.step).toBe(step)
    press(game, "pause")
    expect(run.step).toBeGreaterThan(step)
  })
})

describe("the save", () => {
  it("has the gold and the upgrades in it when the game is opened again", () => {
    const game = newGame()
    toRun(game).gold = 1000
    die(game)
    press(game, "confirm")
    press(game, "confirm")
    game.choose("porridge")
    press(game, "confirm")
    const again = newGame()
    expect(again.legacy.gold).toBe(game.legacy.gold)
    expect(again.legacy.levels).toEqual(game.legacy.levels)
    expect(Object.keys(again.legacy.levels)).not.toEqual([])
  })

  it("keeps the color that a beaten boss leaves to the next castle", () => {
    const game = newGame()
    const run = toRun(game)
    expect(run.rooms.some(({ color }) => color === 0)).toBe(true)
    run.ending = "won"
    for (let i = 0; i < 600 && game.screen.name === "run"; i += 1) wait(game, 1)
    const next = toRun(newGame())
    expect(next.rooms.every(({ color }) => color > 0)).toBe(true)
    expect(next.rooms.some(({ color }) => color < 0.5)).toBe(true)
  })

  it("is begun anew if it can't be read", () => {
    saved = "{nonsense"
    expect(newGame().legacy.gold).toBe(0)
  })
})
