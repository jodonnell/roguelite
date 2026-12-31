import { beforeEach, describe, expect, it } from "vitest"
import { type Buttons, NO_BUTTONS } from "@/src/session/buttons"
import { createGame, type Game, LIGHT_STEPS } from "@/src/session/game"
import { hurtHero } from "@/src/sim/hurt"
import { isOpen } from "@/src/sim/legacy"
import type { Run } from "@/src/sim/state"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import type { Upgrade } from "@/src/sim/upgrades/upgrade"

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
/** Lets the screen settle, then points at something with the mouse. */
const choose = (game: Game, what: Parameters<Game["choose"]>[0]) => {
  wait(game, 60)
  game.choose(what)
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
const summaryOf = ({ screen }: Game) => {
  if (screen.name !== "summary") throw new Error(`On the ${screen.name}`)
  return screen
}
const names = Object.keys(upgrades) as UpgradeName[]
const toRun = (game: Game) => {
  press(game, "confirm")
  expect(game.screen.name).toBe("upgrades")
  press(game, "confirm")
  // Whoever has won before comes by the gate.
  if (game.screen.name === "gate") press(game, "confirm")
  return runOf(game)
}
const die = (game: Game) => {
  const run = runOf(game)
  run.hero.safeSteps = 0
  hurtHero(run, 10_000, 0)
  for (let i = 0; i < 600 && game.screen.name === "run"; i += 1) wait(game, 1)
  expect(game.screen.name).toBe("summary")
}
/** Ends a run with a win, however far it had come. */
const fell = (game: Game) => {
  runOf(game).ending = "won"
  for (let i = 0; i < 1200 && game.screen.name === "run"; i += 1) wait(game, 1)
}
/** Wins, and goes on to the next heirs. */
const win = (game: Game) => {
  toRun(game)
  fell(game)
  for (let i = 0; i < 9 && game.screen.name !== "heirs"; i += 1) {
    wait(game, LIGHT_STEPS)
    press(game, "confirm")
  }
  expect(game.screen.name).toBe("heirs")
}
/** Leaves the last page, once the light has reached the family's window. */
const turnPage = (game: Game) => {
  wait(game, LIGHT_STEPS)
  press(game, "confirm")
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
    turnPage(game)
    expect(game.screen.name).toBe("heirs")
  })

  it("comes by the gate once the castle was won, and burns what is lit there", () => {
    const game = newGame()
    win(game)
    press(game, "confirm")
    press(game, "confirm")
    expect(game.screen).toMatchObject({ name: "gate", chosen: "go" })
    choose(game, "timidTaper")
    press(game, "confirm")
    choose(game, "cousinsCandle")
    press(game, "confirm")
    // There is only one match.
    expect(game.screen).toMatchObject({ refusals: 1 })
    choose(game, "go")
    press(game, "confirm")
    expect(runOf(game).candles.lit).toEqual(["timidTaper"])
    // They burn until somebody puts them out.
    expect(openGame().legacy.lit).toEqual(["timidTaper"])
  })

  it("goes from candle to candle with the arrows, and back to the gate", () => {
    const game = newGame()
    win(game)
    press(game, "confirm")
    press(game, "confirm")
    press(game, "left")
    if (game.screen.name !== "gate") throw new Error()
    expect(game.screen.chosen).not.toBe("go")
    for (let i = 0; i < 5; i += 1) press(game, "right")
    expect(game.screen.chosen).toBe("go")
    press(game, "pause")
    expect(game.screen.name).toBe("upgrades")
  })

  it("tells the end of the story, and shows what is new in the chronicle", () => {
    const game = newGame()
    toRun(game)
    fell(game)
    expect(game.screen).toMatchObject({ name: "ending", part: 1 })
    wait(game, 60)
    press(game, "confirm")
    expect(game.screen.name).toBe("summary")
    turnPage(game)
    if (game.screen.name !== "chronicle") throw new Error()
    expect(game.screen.fresh.length).toBeGreaterThan(0)
    expect(game.legacy.deeds).toEqual(game.screen.fresh)
    press(game, "confirm")
    expect(game.screen.name).toBe("heirs")
  })

  it("leads from the title to the chronicle and to the castle of the day", () => {
    expect(openGame().screen).toMatchObject({
      choices: ["begin", "options", "quit"],
    })
    const first = newGame()
    toRun(first)
    die(first)
    const game = openGame()
    game.open("chronicle")
    expect(game.screen.name).toBe("chronicle")
    press(game, "pause")
    expect(game.screen.name).toBe("title")
    game.open("daily")
    press(game, "confirm")
    const { heir, levels } = runOf(game)
    const { family, gold } = game.legacy
    const before = family.length
    runOf(game).gold = 30
    for (let i = 0; i < 2; i += 1) {
      const run = runOf(game)
      expect({ heir: run.heir, levels: run.levels }).toEqual({ heir, levels })
      // Moths or an egg may save it from the first.
      for (let hits = 0; hits < 9 && !run.ending; hits += 1) {
        run.hero.safeSteps = 0
        hurtHero(run, 10_000, 0)
      }
      for (let n = 0; n < 600 && game.screen.name === "run"; n += 1) {
        wait(game, 1)
      }
      expect(game.screen.name).toBe("daily")
      if (i === 0) press(game, "confirm")
    }
    // It belongs to nobody, but its gold comes home once.
    expect(game.legacy.family).toHaveLength(before)
    expect(game.legacy.gold).toBeGreaterThanOrEqual(gold + 30)
    expect(game.legacy.days).toMatchObject([{ tries: 2 }])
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
    choose(game, 2)
    expect(game.screen).toMatchObject({ name: "heirs", chosen: 2 })
    press(game, "confirm")
    choose(game, "whetstone")
    expect(game.screen).toMatchObject({ chosen: "whetstone" })
    // What belongs to another page is not chosen on this one.
    choose(game, 1)
    expect(game.screen).toMatchObject({ chosen: "whetstone" })
  })

  it("lets a mouse choose nothing on a page that has just come", () => {
    const game = newGame()
    game.choose(2)
    expect(game.screen).toMatchObject({ name: "heirs", chosen: 0 })
    press(game, "confirm")
    // The second click of a double click, where an upgrade lies now
    game.choose("whetstone")
    expect(game.screen).toMatchObject({ name: "upgrades", chosen: "go" })
  })

  it("brings the light to the family's window before the page turns", () => {
    const game = newGame()
    toRun(game)
    die(game)
    const hasLight = () =>
      game.screen.name === "summary" && game.screen.hasLight
    const pressAtOnce = () => {
      game.step({ ...NO_BUTTONS, attack: true })
      game.step(NO_BUTTONS)
    }
    expect(hasLight()).toBe(false)
    while (!game.isSettled) wait(game, 1)
    pressAtOnce()
    expect(hasLight()).toBe(true)
    pressAtOnce()
    expect(game.screen.name).toBe("heirs")
  })

  it("lights the family's window by itself, if nothing is pressed", () => {
    const game = newGame()
    toRun(game)
    die(game)
    wait(game, LIGHT_STEPS)
    expect(game.screen).toMatchObject({ name: "summary", hasLight: true })
  })

  it("tells at the end of a run what it has opened in the tail", () => {
    const game = newGame()
    const { hero } = toRun(game).heir
    const others = names.filter((name) => !isOpen(game.legacy, name))
    die(game)
    const { opened } = summaryOf(game)
    expect(opened).toEqual(others.filter((name) => isOpen(game.legacy, name)))
    expect(opened).not.toEqual([])
    for (const name of opened) {
      expect((upgrades[name] as Upgrade).needs).toEqual({ type: "gone", hero })
    }
  })

  it("keeps the gold of an heir that fell, to spend on an upgrade", () => {
    const game = newGame()
    toRun(game).gold = 100
    die(game)
    expect(game.legacy.gold).toBe(100)
    turnPage(game)
    press(game, "confirm")
    if (game.screen.name !== "upgrades") throw new Error()
    choose(game, "porridge")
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
        if (from) choose(game, from)
        press(game, way)
        seen.add(chosen())
      }
    }
    expect(seen).toEqual(new Set(["go", ...Object.keys(upgrades)]))
  })

  it("counts how often an upgrade was too dear, so that it can be shown", () => {
    const game = newGame()
    press(game, "confirm")
    choose(game, "whetstone")
    expect(game.screen).toMatchObject({ refusals: 0 })
    press(game, "confirm")
    press(game, "confirm")
    expect(game.screen).toMatchObject({ refusals: 2 })
  })

  it("takes a card that a mouse points at, with the key for a yes", () => {
    const game = newGame()
    const run = toRun(game)
    run.finds.offer = {
      cards: ["pickledBees", "lateClock"],
      chosen: 0,
      picks: 1,
      bundle: null,
      isShop: false,
      gold: 1,
      refusals: 0,
      steps: 0,
    }
    choose(game, 1)
    press(game, "confirm")
    expect(run.finds.has).toEqual(["lateClock"])
  })

  it("is paused when its player goes away, and stays so", () => {
    const game = newGame()
    game.goAway()
    const run = toRun(game)
    game.goAway()
    game.goAway()
    const { step } = run
    wait(game, 5)
    expect(run.step).toBe(step)
    press(game, "pause")
    wait(game, 5)
    expect(run.step).toBeGreaterThan(step)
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
    turnPage(game)
    press(game, "confirm")
    choose(game, "porridge")
    press(game, "confirm")
    const again = newGame()
    expect(again.legacy.gold).toBe(game.legacy.gold)
    expect(again.legacy.levels).toEqual(game.legacy.levels)
    expect(Object.keys(again.legacy.levels)).not.toEqual([])
  })

  it("has the gold of a run that was left, and only once if it goes on", () => {
    const game = newGame()
    toRun(game).gold = 100
    game.leave()
    expect(newGame().legacy.gold).toBe(100)
    // The browser kept its window.
    die(game)
    expect(newGame().legacy.gold).toBe(100)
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
