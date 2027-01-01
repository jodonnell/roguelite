import { beforeEach, describe, expect, it } from "vitest"
import { type Buttons, NO_BUTTONS } from "@/src/session/buttons"
import { createGame, type Game } from "@/src/session/game"
import type { SaveStorage } from "@/src/session/save"
import { hurtHero } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { writeDown } from "@/src/sim/writeDown"
import { createOldFamily } from "../sim/family"

let texts: Map<string, string>
let storage: SaveStorage
beforeEach(() => {
  texts = new Map([["legacy", JSON.stringify(createOldFamily(5))]])
  storage = {
    getItem: (key) => texts.get(key) ?? null,
    setItem: (key, text) => void texts.set(key, text),
  }
})

const open = (version = "one") => createGame({ storage, seed: 5, version })
const wait = (game: Game, steps: number) => {
  for (let i = 0; i < steps; i += 1) game.step(NO_BUTTONS)
}
const press = (game: Game, button: keyof Buttons) => {
  wait(game, 60)
  game.step({ ...NO_BUTTONS, [button]: true })
  game.step(NO_BUTTONS)
}
const runOf = ({ screen }: Game): Run => {
  if (screen.name !== "run") throw new Error(`On the screen ${screen.name}`)
  return screen.run
}
const titleOf = ({ screen }: Game) => {
  if (screen.name !== "title") throw new Error(`On the screen ${screen.name}`)
  return screen
}
/** Sets out, whatever pages there are before that. */
const setOut = (game: Game) => {
  for (let i = 0; i < 9 && game.screen.name !== "run"; i += 1)
    press(game, "confirm")
  return runOf(game)
}
/** Goes through a door into the next room, and tells what it was like then. */
const goThroughDoor = (game: Game, gold = 30) => {
  const run = runOf(game)
  run.gold = gold
  run.hero.health -= 1
  walkOut(run)
  wait(game, 1)
  return stateOf(run)
}
/** All of a run, but for the keys that were held: those are of the one who plays. */
const stateOf = ({ hero, folk, ...run }: Run) =>
  writeDown({
    ...run,
    hero: { ...hero, held: null },
    folk: { ...folk, held: null },
  })
/** Puts the hero right behind a door of its room. */
const walkOut = (run: Run) => {
  const [{ side, box }] = run.rooms[run.at].doors
  const middle = { x: (box.left + box.right) / 2, y: box.bottom }
  const { hero } = run
  Object.assign(hero, middle, { vx: 0, vy: 0 })
  if (side === "left") hero.x = box.left - 1
  if (side === "right") hero.x = box.right + 1
  if (side === "top") hero.y = box.top + hero.height / 2 - 2
  if (side === "bottom") hero.y = box.bottom + hero.height
}
const fall = (game: Game) => {
  const run = runOf(game)
  run.hero.safeSteps = 0
  hurtHero(run, 10_000, 0)
}
/** What the last heir has brought home: a fall may cost all of it, or a part. */
const broughtHome = ({ legacy }: Game) => legacy.family.at(-1)?.gold ?? 0
const kept = () => {
  const game = open()
  setOut(game)
  return { game, atDoor: goThroughDoor(game) }
}

describe("a run that is kept at a door", () => {
  it("goes on from there when the game is opened again", () => {
    const { game, atDoor } = kept()
    wait(game, 50)
    runOf(game).gold = 99
    const again = open()
    const title = titleOf(again)
    expect(title.choices[0]).toBe("goOn")
    expect(title.kept?.gold).toBe(30)
    again.open("goOn")
    expect(stateOf(runOf(again))).toBe(atDoor)
  })

  it("isn't there before the first door", () => {
    setOut(open())
    expect(titleOf(open()).choices).not.toContain("goOn")
  })

  it("is kept as it comes into the next part of the castle", () => {
    const { game } = kept()
    const { part } = runOf(game)
    runOf(game).passing = 0
    wait(game, 60)
    const again = open()
    again.open("goOn")
    expect(runOf(again).part).toBe(part + 1)
  })

  it("can be gone on with again and again, without more of anything", () => {
    const { atDoor } = kept()
    for (let i = 0; i < 3; i += 1) {
      const game = open()
      game.open("goOn")
      expect(stateOf(runOf(game))).toBe(atDoor)
      wait(game, 20)
      game.leave()
    }
  })

  it("counts a lord that fell before the door once", () => {
    const game = open()
    setOut(game)
    runOf(game).passing = 0
    wait(game, 60)
    const again = open()
    const { bosses } = again.legacy
    again.open("goOn")
    fall(again)
    wait(again, 200)
    expect(again.legacy.bosses).toBe(bosses + 1)
    expect(open().legacy.bosses).toBe(bosses + 1)
  })
})

describe("the end of a run that was kept", () => {
  it.each(["fallen", "home", "won"] as const)(
    "takes it away at once if it is %s, and the heir is gone though the page is closed",
    (ending) => {
      const { game } = kept()
      const { length } = game.legacy.family
      if (ending === "fallen") fall(game)
      else runOf(game).ending = ending
      wait(game, 1)
      expect(game.screen.name).toBe("run")
      game.leave()
      const again = open()
      expect(titleOf(again).choices).not.toContain("goOn")
      expect(again.legacy.family).toHaveLength(length + 1)
      const gold = broughtHome(again)
      expect(gold).toBeLessThanOrEqual(30)
      expect(again.legacy.gold).toBe(gold)
      // And it counts once if nobody closes it.
      for (let i = 0; i < 400 && game.screen.name === "run"; i += 1)
        wait(game, 1)
      expect(open().legacy.family).toHaveLength(length + 1)
      expect(open().legacy.gold).toBe(gold)
    },
  )

  it("is none if somebody helps the heir up after all", () => {
    const { game, atDoor } = kept()
    const run = runOf(game)
    const { length } = game.legacy.family
    run.ending = "fallen"
    wait(game, 1)
    expect(titleOf(open()).choices).not.toContain("goOn")
    run.ending = null
    wait(game, 1)
    const again = open()
    expect(again.legacy.family).toHaveLength(length)
    again.open("goOn")
    expect(stateOf(runOf(again))).toBe(atDoor)
  })
})

describe("whoever begins while a run is kept", () => {
  it("is asked first, and can still go on", () => {
    kept()
    const game = open()
    press(game, "confirm")
    expect(titleOf(game)).toMatchObject({
      isAsking: true,
      choices: ["goOn", "giveUp"],
    })
    game.open("stay")
    expect(titleOf(game).isAsking).toBe(false)
    press(game, "confirm")
    game.open("goOn")
    expect(runOf(game).gold).toBe(30)
  })

  it("has the heir fall by giving the run up", () => {
    kept()
    const game = open()
    const { length } = game.legacy.family
    press(game, "confirm")
    game.open("giveUp")
    expect(game.screen.name).toBe("summary")
    expect(open().legacy.family).toHaveLength(length + 1)
    expect(titleOf(open()).choices).not.toContain("goOn")
    for (let i = 0; i < 9 && game.screen.name !== "heirs"; i += 1)
      press(game, "confirm")
    expect(setOut(game).gold).toBe(0)
  })
})

describe("the castle of the day", () => {
  it("isn't kept, and leaves the run of the family where it is", () => {
    const { atDoor } = kept()
    const game = open()
    game.open("daily")
    press(game, "confirm")
    goThroughDoor(game, 500)
    expect(open().legacy.days).toEqual([])
    const run = runOf(game)
    run.panes = { inTurn: 1 }
    run.ending = "home"
    wait(game, 300)
    expect(game.screen.name).toBe("daily")
    const again = open()
    expect(again.legacy.days).toHaveLength(1)
    expect(again.legacy.gold).toBe(500)
    again.open("goOn")
    expect(stateOf(runOf(again))).toBe(atDoor)
    fall(again)
    wait(again, 1)
    const last = open()
    expect(last.legacy.gold).toBe(500 + broughtHome(last))
    expect(last.legacy.panes).toEqual({ inTurn: 1 })
  })
})

describe("two windows of the game", () => {
  it("leave the run to the one that was begun in last", () => {
    const { game: older } = kept()
    const newer = open()
    // One that only shows its title takes nothing from the other.
    wait(newer, 9)
    wait(older, 9)
    expect(older.screen.name).toBe("run")
    newer.open("goOn")
    wait(older, 1)
    expect(titleOf(older).choices[0]).toBe("goOn")
    goThroughDoor(newer, 77)
    older.open("goOn")
    expect(older.screen.name === "run" || titleOf(older).kept?.gold).toBe(77)
    older.open("goOn")
    expect(runOf(older).gold).toBe(77)
    wait(newer, 1)
    expect(newer.screen.name).toBe("title")
  })

  it("don't bring back who fell in the other", () => {
    const { game: older } = kept()
    const newer = open()
    fall(older)
    wait(older, 200)
    newer.open("goOn")
    expect(titleOf(newer).choices).not.toContain("goOn")
    expect(newer.legacy.family).toEqual(older.legacy.family)
  })
})

describe("a run that can't be gone on with", () => {
  it("is thrown away if it is of another version, and nobody is gone", () => {
    const { game } = kept()
    const { length } = game.legacy.family
    const other = open("two")
    expect(titleOf(other).choices[0]).toBe("begin")
    expect(other.legacy.family).toHaveLength(length)
    expect(titleOf(open()).choices[0]).toBe("begin")
  })

  it.each(["{cut o", "null", "5", "{}", '{"version":"one","run":{}}'])(
    "is thrown away if it is broken: %s",
    (text) => {
      kept()
      texts.set("run", text)
      const game = open()
      expect(titleOf(game).choices[0]).toBe("begin")
      expect(setOut(game).gold).toBe(0)
    },
  )

  it("is none at all where the storage is full, and the game goes on", () => {
    const { setItem } = storage
    storage.setItem = (key, text) => {
      if (text.length > 20_000) throw new Error("Full")
      setItem(key, text)
    }
    const { game } = kept()
    wait(game, 20)
    expect(titleOf(open()).choices[0]).toBe("begin")
    fall(game)
    wait(game, 200)
    expect(game.screen.name).toBe("summary")
  })

  it("is none where the storage is forbidden, and the family stays", () => {
    storage.setItem = () => {
      throw new Error("Denied")
    }
    const { game } = kept()
    fall(game)
    wait(game, 200)
    const { length } = game.legacy.family
    for (let i = 0; i < 9 && game.screen.name !== "heirs"; i += 1)
      press(game, "confirm")
    press(game, "pause")
    expect(game.screen.name).toBe("title")
    press(game, "confirm")
    expect(game.legacy.family).toHaveLength(length)
    expect(setOut(game).ending).toBe(null)
  })
})
