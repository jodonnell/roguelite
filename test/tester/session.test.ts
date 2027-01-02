import { describe, expect, it } from "vitest"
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

const STEPS = 1050
/** The page is closed once in so many steps, and much sooner right after a door. */
const CLOSED = 1200
const CLOSED_AT_DOOR = 20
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
  let recorder = createRecorder({ version: "one", now: () => 0, keep() {} })
  const open = () => {
    recorder = createRecorder({
      version: "one",
      now: () => (time += 1),
      keep: (replay) => void replays.set(replay.at, replay),
    })
    return createGame({
      seed,
      version: "one",
      storage: {
        getItem: (key) => texts.get(key) ?? null,
        setItem: (key, text) => void texts.set(key, text),
      },
      recorder,
    })
  }

  let game: Game = open()
  let played: { run: Run; keys: Hands } | null = null
  /** What there was at the last door. */
  let atDoor: string | null = null
  /** Whether somebody came through a door since the page was opened. */
  let isBeyondDoor = false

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
      isBeyondDoor = true
    }
    if (draw(keeper, isBeyondDoor ? CLOSED_AT_DOOR : CLOSED) > 0) return
    if (draw(keeper, 2) > 0) game.leave()
    recorder.flush()
    isBeyondDoor = false
    game = open()
    const { screen: title } = game
    expect(title.name === "title" && title.kept !== null).toBe(atDoor !== null)
  }

  for (let step = 0; step < STEPS; step += 1) {
    const { screen } = game
    if (screen.name === "run") playOn(screen.run)
    else turnPage()
  }
  recorder.flush()
  return [...replays.values()]
}

/** How many runs were gone on with, in all of these families. */
let goneOnWith = 0

const recorded = new Map<number, Replay[]>()

// These go on with several runs each, and soon. Others take up to five times as long.
describe.each([4, 15, 29, 37, 50])("family %i", (seed) => {
  it("goes on as it was, whenever the page was closed", () => {
    const replays = session(seed)
    recorded.set(seed, replays)
    goneOnWith += replays.filter(({ start }) => "run" in start).length
    expect(replays.length).toBeGreaterThan(0)
  })

  it("plays all of that back as it was", () => {
    for (const replay of recorded.get(seed) ?? []) {
      const player = createPlayer(JSON.parse(JSON.stringify(replay)) as Replay)
      while (player.play());
      expect({ at: replay.at, strayed: player.strayed }).toEqual({
        at: replay.at,
        strayed: null,
      })
    }
  })
})

// Not everybody gets to a door. If nobody does any more, they need other seeds.
it("has somebody who went on with a run", () => {
  expect(goneOnWith).toBeGreaterThan(0)
})
