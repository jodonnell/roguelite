import { FIRST_UPGRADE } from "@/src/sim/firstCastle"
import { beforeEach, describe, expect, it } from "vitest"
import { NO_BUTTONS } from "@/src/session/buttons"
import { feathersOf } from "@/src/session/feathers"
import { createGame, type Game, LIGHT_STEPS } from "@/src/session/game"
import { gateDoors } from "@/src/session/places"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { parts } from "@/src/sim/parts"
import { hurtHero } from "@/src/sim/hurt"
import { createPiece } from "@/src/sim/furniture/piece"
import { gainPane } from "@/src/sim/secrets/gain"
import { laidWith } from "@/src/sim/secrets/secret"
import { affordable, isOpen } from "@/src/sim/legacy"
import { candleNames } from "@/src/sim/candles"
import { newsAt } from "@/src/sim/news"
import { type UpgradeName, upgrades } from "@/src/sim/upgrades"
import { needOf } from "@/src/sim/upgrades/tree"
import { comeInto } from "../sim/play"
import { createOldFamily } from "../sim/family"
import { wait, press, choose, runOf } from "./playing"

let saved: string | null
const others = new Map<string, string>()
const storage = {
  getItem: (key: string) =>
    key === "legacy" ? saved : (others.get(key) ?? null),
  setItem: (key: string, text: string) => {
    if (key === "legacy") saved = text
    else others.set(key, text)
  },
}
const openGame = () => createGame({ storage, seed: 5 })
/** A game of a family that has sent others before. */
const openOldGame = () => {
  const game = openGame()
  const { family } = game.legacy
  if (family.length === 0) family.push(...createOldFamily().family)
  return game
}

/** A game that is past its title. */
const newGame = () => {
  const game = openOldGame()
  press(game, "confirm")
  return game
}
const summaryOf = ({ screen }: Game) => {
  if (screen.name !== "summary") throw new Error(`On the ${screen.name}`)
  return screen
}
const names = Object.keys(upgrades) as UpgradeName[]
const toRun = (game: Game) => {
  press(game, "confirm")
  expect(game.screen.name).toBe("upgrades")
  // It keeps its gold, and goes on.
  press(game, "pause")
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
/** Has the hero taken home from wherever it is. */
const goHome = (game: Game) => {
  runOf(game).ending = "home"
  for (let i = 0; i < 600 && game.screen.name === "run"; i += 1) wait(game, 1)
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
  for (let i = 0; i < 20 && game.screen.name !== "heirs"; i += 1) {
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
const PRESSES = 15
const stepsUntil = (game: Game, name: string, buttonOf: () => string) => {
  let steps = 0
  while (game.screen.name !== name || steps === 0) {
    const button = steps % PRESSES === 0 ? buttonOf() : ""
    game.step({ ...NO_BUTTONS, ...(button && { [button]: true }) })
    steps += 1
    if (steps > 3000) throw new Error(`Stuck on the ${game.screen.name}`)
  }
  return steps
}
beforeEach(() => {
  saved = null
  others.clear()
})

it("tells a lord how many times the family has beaten it", () => {
  const game = newGame()
  const most = () => Math.max(0, ...Object.values(game.legacy.beaten))
  let wins = 0
  // Any lord may be at the end of a castle. There are fewer of them than this.
  for (; most() < 2 && wins < 12; wins += 1) win(game)
  const counts = Object.values(toRun(game).beaten)
  expect(Math.max(...counts)).toBe(2)
  expect(counts.reduce((sum, count) => sum + count, 0)).toBe(wins)
})

describe("the great window", () => {
  it("keeps a pane from the moment it is found, though the page is closed", () => {
    const game = newGame()
    const run = toRun(game)
    gainPane(run, "strayKey", run.hero)
    // The step in which it is found tells of it.
    run.secrets.laid = [
      laidWith({ kind: "strayKey", room: run.at, parts: [], keepsake: 9000 }),
    ]
    const kept = createPiece("keepsake", 9000, run.hero.x, run.hero.y - 60)
    kept.state = "there"
    run.rooms[run.at].pieces.push(kept)
    wait(game, 1)
    expect(toRun(newGame()).panes).toEqual({ strayKey: 2 })
  })
})

describe("a small secret", () => {
  it("leaves its line with the family at once, though the page is closed", () => {
    const game = newGame()
    const run = toRun(game)
    const { x, y } = run.hero
    run.secrets.laid = [
      laidWith({
        kind: "dizzyAunt",
        room: run.at,
        parts: [9000],
        keepsake: -1,
      }),
    ]
    const aunt = createPiece("dizzyAunt", 9000, x, y)
    aunt.state = "swings"
    run.rooms[run.at].pieces.push(aunt)
    run.rooms[run.at].foes = []
    wait(game, 90)
    expect(toRun(newGame()).recipe).toEqual(["dizzyAunt"])
  })
})

describe("the way back into a fight", () => {
  /** Plays on as somebody does who knows the way, and counts the steps. */
  const fallen = () => {
    const game = openOldGame()
    game.legacy.bosses = 1
    game.legacy.deepest = 1
    game.legacy.gear.prints = { mothCoat: [0] }
    game.legacy.looked.wardrobe = []
    press(game, "confirm")
    const run = toRun(game)
    run.hero.safeSteps = 0
    hurtHero(run, 10_000, 0)
    return game
  }

  it("takes a few seconds, though there are a wardrobe and a gate by now", () => {
    const game = fallen()
    const home = stepsUntil(game, "heirs", () => "confirm")
    const back = stepsUntil(game, "run", () => "confirm")
    // Then there is time enough left to walk to the first foe.
    expect((home + back) / STEPS_PER_SECOND).toBeLessThan(5)
  })

  it("does nothing in there with the key that led there", () => {
    const game = fallen()
    stepsUntil(game, "heirs", () => "confirm")
    press(game, "confirm")
    wait(game, 60)
    const hold = () => {
      for (let i = 0; i < 5; i += 1) game.step({ ...NO_BUTTONS, jump: true })
    }
    hold()
    const { y } = runOf(game).hero
    hold()
    expect(runOf(game).hero.y).toBe(y)
    game.step(NO_BUTTONS)
    hold()
    expect(runOf(game).hero.y).toBeLessThan(y)
  })

  it("lets the fall be seen first, whatever is still pressed", () => {
    const game = fallen()
    stepsUntil(game, "summary", () => "attack")
    const seen = fallen()
    for (let i = 0; i < 20; i += 1) {
      seen.step(i % 2 ? NO_BUTTONS : { ...NO_BUTTONS, attack: true })
    }
    expect(seen.screen.name).toBe("run")
  })

  it("has three pages: what happened, who goes next, and the hen", () => {
    const game = fallen()
    const passed = new Set<string>()
    stepsUntil(game, "summary", () => "confirm")
    stepsUntil(game, "run", () => {
      passed.add(game.screen.name)
      return "confirm"
    })
    expect([...passed]).toEqual(["summary", "heirs", "upgrades"])
  })

  it("has a door to the wardrobe and one to the gate, for who wants that", () => {
    const game = fallen()
    stepsUntil(game, "heirs", () => "confirm")
    press(game, "confirm")
    for (const door of ["wardrobe", "gate"] as const) {
      choose(game, door)
      press(game, "confirm")
      expect(game.screen.name).toBe(door)
      press(game, "pause")
      expect(game.screen).toMatchObject({ name: "upgrades", chosen: "go" })
    }
    choose(game, "wardrobe")
    press(game, "confirm")
    press(game, "confirm")
    expect(game.screen.name).toBe("run")
  })

  it("leads to the part that the promise is about, if it is open", () => {
    const game = fallen()
    const last = game.legacy.family.at(-1)
    Object.assign(last ?? {}, { part: 1, cameHome: false, hasWon: false })
    Object.assign(game.legacy, { deepest: 1, bosses: 1 })
    stepsUntil(game, "heirs", () => "confirm")
    if (game.screen.name !== "heirs") throw new Error("Nobody steps forward")
    const at = game.screen.heirs.findIndex(({ vow }) => vow?.kind === "hat")
    const of = { name: "Ada Lark", hero: "miller" }
    Object.assign(game.screen.heirs[at], {
      vow: { kind: "hat", of, part: 1, isLast: false, pays: 90 },
    })
    choose(game, at)
    press(game, "confirm")
    expect(game.screen).toMatchObject({ name: "upgrades", chosen: "gate" })
    press(game, "confirm")
    expect(game.screen).toMatchObject({ name: "gate", chosen: gateDoors[1] })
    press(game, "confirm")
    expect(runOf(game).part).toBe(1)
    expect(runOf(game).vow?.place).not.toBeNull()
  })

  it("has no door to what the family doesn't know yet", () => {
    const game = newGame()
    press(game, "confirm")
    for (const door of ["wardrobe", "gate"] as const) {
      choose(game, door)
      expect(game.screen).toMatchObject({ name: "upgrades", chosen: "go" })
    }
  })

  it("calls to a door until somebody went through it", () => {
    const game = fallen()
    stepsUntil(game, "heirs", () => "confirm")
    press(game, "confirm")
    expect(newsAt(game.legacy, "gate")).not.toEqual([])
    choose(game, "gate")
    press(game, "confirm")
    expect(newsAt(openGame().legacy, "gate")).toEqual([])
  })
})

describe("what comes next", () => {
  const nextOf = (game: Game) => {
    const next = game.foresee()
    if (!next) throw new Error("Nothing is foreseen")
    return next.castle
  }

  it("is the castle that is entered then, whatever is chosen", () => {
    const game = openOldGame()
    const first = nextOf(game)
    press(game, "confirm")
    expect(nextOf(game)).toEqual(first)
    press(game, "right")
    press(game, "confirm")
    game.legacy.gold = 10_000
    choose(game, "whetstone")
    press(game, "confirm")
    expect(nextOf(game)).toEqual(first)
    choose(game, "go")
    press(game, "confirm")
    expect(runOf(game).castle).toEqual(first)
    expect(game.foresee()).toBeNull()

    die(game)
    const second = nextOf(game)
    expect(second).not.toEqual(first)
    turnPage(game)
    expect(toRun(game).castle).toEqual(second)
  })

  it("is the first castle for a family that is told what happened to it", () => {
    const game = openGame()
    const first = nextOf(game)
    press(game, "confirm")
    expect(game.screen.name).toBe("opening")
    expect(nextOf(game)).toEqual(first)
    press(game, "confirm")
    expect(runOf(game).castle).toEqual(first)
  })

  it("changes nothing by being looked at", () => {
    const [looked, other] = [openGame(), openGame()]
    looked.foresee()
    looked.foresee()
    expect(looked.legacy).toEqual(other.legacy)
  })
})

describe("the way through the game", () => {
  it("begins with the title, and any button leads on", () => {
    for (const button of ["confirm", "jump", "right", "pause"] as const) {
      const game = openOldGame()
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

  it("has a gate once the castle was won, and burns what is lit there", () => {
    const game = newGame()
    win(game)
    press(game, "confirm")
    choose(game, "gate")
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
    choose(game, "gate")
    press(game, "confirm")
    press(game, "left")
    if (game.screen.name !== "gate") throw new Error()
    expect(game.screen.chosen).not.toBe("go")
    for (let i = 0; i < 5; i += 1) press(game, "right")
    expect(game.screen.chosen).toBe("go")
    press(game, "pause")
    expect(game.screen.name).toBe("upgrades")
  })

  it("has the doors at the gate one above the other, the deepest at the top", () => {
    const game = newGame()
    win(game)
    game.legacy.deepest = parts.length - 1
    press(game, "confirm")
    choose(game, "gate")
    press(game, "confirm")
    for (const door of gateDoors.slice(1)) {
      press(game, "up")
      expect(game.screen).toMatchObject({ name: "gate", chosen: door })
    }
    for (const door of gateDoors.slice(0, -1).toReversed()) {
      press(game, "down")
      expect(game.screen).toMatchObject({ name: "gate", chosen: door })
    }
  })

  it("tells the end of the story, and then who goes next", () => {
    const game = newGame()
    toRun(game)
    fell(game)
    expect(game.screen).toMatchObject({ name: "belfry", part: 1 })
    stepsUntil(game, "summary", () => "confirm")
    turnPage(game)
    expect(game.screen.name).toBe("heirs")
  })

  it("tells it to the end if nobody presses, and waits there", () => {
    const game = newGame()
    toRun(game)
    fell(game)
    if (game.screen.name !== "belfry") throw new Error()
    wait(game, game.screen.tale.ends + 60)
    expect(game.screen.name).toBe("belfry")
    press(game, "confirm")
    expect(game.screen.name).toBe("summary")
  })

  it("has another part of the story after it, for enough candles", () => {
    const game = newGame()
    win(game)
    const run = toRun(game)
    run.candles.lit = candleNames.slice(0, 5)
    fell(game)
    expect(game.screen).toMatchObject({ name: "belfry", part: 2 })
    stepsUntil(game, "ending", () => "confirm")
    press(game, "confirm")
    press(game, "confirm")
    expect(game.screen.name).toBe("summary")
  })

  it("keeps what is new in the chronicle for whoever opens it", () => {
    const before = newGame()
    win(before)
    // The page may be closed before.
    const game = openGame()
    game.open("chronicle")
    if (game.screen.name !== "chronicle") throw new Error()
    expect(game.screen.fresh).not.toEqual([])
    expect(game.screen.fresh).toEqual(before.legacy.deeds)
    press(game, "confirm")
    expect(game.screen.name).toBe("title")
    for (const one of [game, openGame()]) {
      one.open("chronicle")
      expect(one.screen).toMatchObject({ name: "chronicle", fresh: [] })
    }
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
      press(game, "confirm")
    }
    // Who falls there brings nothing home either.
    expect(game.legacy.gold).toBeLessThan(gold + 30)
    runOf(game).gold = 30
    goHome(game)
    expect(game.screen.name).toBe("daily")
    expect(game.legacy.gold).toBeGreaterThanOrEqual(gold + 30)
    // It belongs to nobody.
    expect(game.legacy.family).toHaveLength(before)
    expect(game.legacy.days).toMatchObject([{ tries: 3 }])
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
    expect(game.screen.name).not.toBe("summary")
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
    // Others open for the second heir, whoever that is.
    game.legacy.family.length = 1
    // The first on offer is of the same kind as the one before.
    press(game, "confirm")
    game.step({ ...NO_BUTTONS, right: true })
    choose(game, 1)
    press(game, "confirm")
    press(game, "confirm")
    const { hero } = runOf(game).heir
    const others = names.filter((name) => !isOpen(game.legacy, name))
    die(game)
    const { opened } = summaryOf(game)
    expect(opened).toEqual(others.filter((name) => isOpen(game.legacy, name)))
    // Some wait for a hero like this one, and others only for more heirs.
    const waited = opened.filter((name) => needOf(name))
    expect(waited).not.toEqual([])
    expect(waited.length).toBeLessThan(opened.length)
    for (const name of waited) {
      expect(needOf(name)).toEqual({ type: "gone", hero })
    }
  })

  it("gets a part of the gold of an heir that fell", () => {
    const game = newGame()
    toRun(game).gold = 100
    die(game)
    expect(game.legacy.gold).toBeGreaterThan(0)
    expect(game.legacy.gold).toBeLessThan(100)
  })

  it("keeps the gold of an heir that came home, to spend on an upgrade", () => {
    const game = newGame()
    toRun(game).gold = 100
    goHome(game)
    expect(summaryOf(game).run.ending).toBe("home")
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
    game.legacy.bosses = 1
    game.legacy.gear.prints = { mothCoat: [0] }
    game.legacy.looked.wardrobe = []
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
    const doors = ["go", "wardrobe", "gate"]
    const grown = feathersOf(game.legacy).keys()
    expect(seen).toEqual(new Set([...doors, ...grown]))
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
      health: 1,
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

describe("the first run of a family", () => {
  /** Past the title, and past what is told then. */
  const newFamily = () => {
    const game = openGame()
    press(game, "confirm")
    press(game, "confirm")
    return game
  }

  it("is told what happened, and then goes right into the castle", () => {
    const game = openGame()
    press(game, "confirm")
    expect(game.screen.name).toBe("opening")
    for (let i = 0; i < 3000 && game.screen.name === "opening"; i += 1) {
      wait(game, 1)
    }
    expect(runOf(game).gone).toBe(0)
  })

  it("can skip what is told, and isn't told it again", () => {
    expect(runOf(newFamily()).gone).toBe(0)
    const again = openGame()
    press(again, "confirm")
    expect(runOf(again).gone).toBe(0)
  })

  it("brings home enough for a first upgrade, however early it ends", () => {
    const game = newFamily()
    die(game)
    expect(affordable(game.legacy)).not.toEqual([])
    turnPage(game)
    expect(game.screen.name).toBe("heirs")
  })

  it("points at a first upgrade that it can pay for, then at the way in", () => {
    const game = newFamily()
    die(game)
    turnPage(game)
    press(game, "confirm")
    expect(game.screen).toMatchObject({ chosen: FIRST_UPGRADE })
    press(game, "confirm")
    expect(game.legacy.levels).toEqual({ [FIRST_UPGRADE]: 1 })
    expect(game.screen).toMatchObject({ name: "upgrades", chosen: "go" })
    press(game, "confirm")
    // It is seen at once what was bought, and only then.
    expect(game.screen).toMatchObject({ bought: [FIRST_UPGRADE] })
    expect(runOf(game).stats.airJumps).toBeGreaterThan(0)
    die(game)
    turnPage(game)
    toRun(game)
    expect(game.screen).toMatchObject({ bought: [] })
  })
})

describe("the save", () => {
  it("is begun anew if it tells of something that isn't there", () => {
    const old = createOldFamily()
    saved = JSON.stringify({ ...old, gold: 500, deeds: ["noSuchDeed"] })
    const game = openGame()
    expect(game.legacy.gold).toBe(0)
    expect(game.legacy.family).toEqual([])
    expect(game.foresee()).not.toBeNull()
  })

  it("has the gold and the upgrades in it when the game is opened again", () => {
    const game = newGame()
    toRun(game).gold = 1000
    goHome(game)
    turnPage(game)
    press(game, "confirm")
    choose(game, "porridge")
    press(game, "confirm")
    const again = newGame()
    expect(again.legacy.gold).toBe(game.legacy.gold)
    expect(again.legacy.levels).toEqual(game.legacy.levels)
    expect(Object.keys(again.legacy.levels)).not.toEqual([])
  })

  it("has nothing of what a run that was left had in its purse", () => {
    const game = newGame()
    const run = toRun(game)
    run.gold = 100
    // A new room is a reason to save, but only what was found out.
    run.panes = { inTurn: 1 }
    comeInto(run, run.castle.rooms[run.at].exits[0].to)
    wait(game, 2)
    game.leave()
    const { legacy } = openOldGame()
    expect(legacy.gold).toBe(0)
    expect(legacy.panes).toEqual({ inTurn: 1 })
    // The browser kept its window, and it goes on.
    goHome(game)
    expect(openOldGame().legacy.gold).toBe(100)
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

describe("the small door", () => {
  it("isn't on the title before one of the family has gone through it", () => {
    const { screen } = openOldGame()
    expect(screen.name === "title" && screen.choices).not.toContain("smallDoor")
  })

  it("has a run begin in the small house, and only that run", () => {
    const game = openOldGame()
    game.legacy.lore.hasSmallDoor = true
    game.open("smallDoor")
    expect(game.screen.name).toBe("heirs")
    press(game, "confirm")
    for (let i = 0; i < 6 && game.screen.name !== "run"; i += 1) {
      press(game, "confirm")
    }
    const run = runOf(game)
    expect(run.castle.rooms[run.at].template).toBe("smallHouse")

    run.hero.safeSteps = 0
    for (let hits = 0; hits < 9 && !run.ending; hits += 1) {
      run.hero.safeSteps = 0
      hurtHero(run, 10_000, 0)
    }
    for (let i = 0; i < 20; i += 1) {
      wait(game, 300)
      press(game, "confirm")
      if (game.screen.name === "run" && game.screen.run !== run) break
    }
    const next = runOf(game)
    expect(next).not.toBe(run)
    expect(next.at).toBe(next.castle.start)
  })
})

describe("the whole map", () => {
  it("is open for as long as its key is held, and the castle goes on behind it", () => {
    const game = newGame()
    const run = toRun(game)
    const isOpen = () => game.screen.name === "run" && !!game.screen.isMapOpen
    const { step } = run
    for (let i = 0; i < 5; i += 1) game.step({ ...NO_BUTTONS, map: true })
    expect(isOpen()).toBe(true)
    expect(run.step).toBeGreaterThan(step)
    wait(game, 1)
    expect(isOpen()).toBe(false)
  })

  it("isn't there while the run is paused, which has one of its own", () => {
    const game = newGame()
    toRun(game)
    press(game, "pause")
    game.step({ ...NO_BUTTONS, map: true })
    expect(game.screen).toMatchObject({ isPaused: true, isMapOpen: false })
  })
})
