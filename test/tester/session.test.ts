import { expect, it } from "vitest"
import { type Buttons, NO_BUTTONS } from "@/src/session/buttons"
import { createGame, type Game } from "@/src/session/game"
import { type GateDoor, gateDoors } from "@/src/session/places"
import { createPlayer } from "@/src/session/replay/play"
import { createRecorder } from "@/src/session/replay/recorder"
import type { Replay } from "@/src/session/replay/replay"
import { draw, pick, seedRandom } from "@/src/sim/random"
import type { Run } from "@/src/sim/state"
import { writeDown } from "@/src/sim/writeDown"
import { createOldFamily } from "../sim/family"
import { beatenBy, luckBy, rememberedBy } from "./before"
import { type Hands, HANDS } from "./hands"

/*
 * Somebody who plays one run after the other, and closes the page whenever they like. What
 * they go on with has to be what there was at the last door, and every run has to go the
 * same way again from its recording.
 */

const STEPS = 2200
/** The page is closed once in so many steps. */
const CLOSED = 300
const PAGES: readonly (keyof Buttons)[] = ["confirm", "confirm", "left", "down"]

/** All of it but for the keys that were held, which are of who plays. */
const stateOf = ({ hero, folk, ...run }: Run) =>
  writeDown({
    ...run,
    hero: { ...hero, held: null },
    folk: { ...folk, held: null },
  })

const session = (seed: number) => {
  const keeper = { random: seedRandom(seed) }
  const family = {
    ...createOldFamily(seed),
    deepest: gateDoors.length - 1,
    luck: luckBy(seed),
    beaten: beatenBy(seed),
    remembered: rememberedBy(seed),
  }
  const texts = new Map([["legacy", JSON.stringify(family)]])
  const replays = new Map<number, Replay>()
  let time = 0
  const open = () =>
    createGame({
      seed,
      version: "one",
      storage: {
        getItem: (key) => texts.get(key) ?? null,
        setItem: (key, text) => void texts.set(key, text),
      },
      recorder: createRecorder({
        version: "one",
        now: () => (time += 1),
        keep: (replay) => void replays.set(replay.at, replay),
      }),
    })

  let game: Game = open()
  let played: { run: Run; keys: Hands } | null = null
  /** What there was at the last door. */
  let atDoor: string | null = null
  let doors = 0

  const turnPage = () => {
    played = null
    const { screen } = game
    if (screen.name === "title" && screen.kept) {
      game.open("goOn")
      if (game.screen.name !== "run") throw new Error("It doesn't go on")
      expect(stateOf(game.screen.run) === atDoor).toBe(true)
      return
    }
    if (screen.name === "upgrades") game.choose("gate")
    if (screen.name === "gate") game.choose(pick<GateDoor>(keeper, gateDoors))
    game.step({ ...NO_BUTTONS, [pick(keeper, PAGES)]: true })
    for (let i = 0; i < 13; i += 1) game.step(NO_BUTTONS)
  }
  const playOn = (run: Run) => {
    if (played?.run !== run) {
      const way = draw(keeper, 3) > 0 ? "expert" : "mashing"
      played = { run, keys: HANDS[way](keeper, run) }
    }
    game.step({ ...NO_BUTTONS, ...played.keys(run) })
    const { screen } = game
    if (screen.name !== "run" || screen.run.ending) atDoor = null
    else if (
      screen.run !== run ||
      run.events.some(({ type }) => type === "room")
    ) {
      atDoor = stateOf(screen.run)
      doors += 1
    }
    if (draw(keeper, CLOSED) > 0) return
    if (draw(keeper, 2) > 0) game.leave()
    game = open()
    const { screen: title } = game
    expect(title.name === "title" && title.kept !== null).toBe(atDoor !== null)
  }

  for (let step = 0; step < STEPS; step += 1) {
    const { screen } = game
    if (screen.name === "run") playOn(screen.run)
    else turnPage()
  }
  game.leave()
  return { doors, replays: [...replays.values()] }
}

/** Which of them end a run so soon changes with the rules, so there are a few. */
const SEEDS = [2, 22, 36]
const ended = { doors: 0, replays: 0 }

it.each(SEEDS)("goes on and plays back as it was, family %i", (seed) => {
  const { doors, replays } = session(seed)
  ended.doors += doors
  ended.replays += replays.length
  for (const replay of replays) {
    const player = createPlayer(JSON.parse(JSON.stringify(replay)) as Replay)
    while (player.play());
    expect({ at: replay.at, strayed: player.strayed }).toEqual({
      at: replay.at,
      strayed: null,
    })
  }
})

it("has gone through doors and ended runs for that", () => {
  expect(ended.doors).toBeGreaterThan(0)
  expect(ended.replays).toBeGreaterThan(0)
})
