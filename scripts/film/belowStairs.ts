import type { HeroName } from "@/src/sim/heroes"
import { enterRoom } from "@/src/sim/doors"
import { parts } from "@/src/sim/parts"
import { isWon } from "@/src/sim/room"
import { stepRun } from "@/src/sim/run"
import { createBot, LEVELS } from "../../test/bot/bot"
import { acquainted, beginRun } from "../../test/bot/learning"
import { startWith } from "../../test/bot/measure"
import { gameOf, type Scene } from "./stage"

/*
 * Real rooms of the first part with all of their foes, and the `player` bot in them, to
 * see how the foes fight together: `npm run film below-`.
 */

const HEROES: readonly HeroName[] = [
  "bellguard",
  "magpie",
  "miller",
  "foxglove",
]
const LEVELS_BOUGHT = {
  porridge: 4,
  quiltedVest: 1,
  whetstone: 1,
  cloudBoots: 1,
}
/** So many heirs have gone before. */
const GONE = [2, 5, 9, 14]
const KNOWS = 30

/** The `turn`th castle, in its `room`th room. */
export const below = (turn: number, room: number): Scene => {
  const hero = HEROES[turn % HEROES.length]
  const run = startWith({
    random: 7000 + turn * 131,
    heir: { name: "Bot", hero, quirk: "storyteller" },
    levels: LEVELS_BOUGHT,
    gone: GONE[Math.floor(turn / HEROES.length) % GONE.length],
    level: "player",
  })
  run.hunter = null
  enterRoom(run, room, run.castle.rooms[room].exits[0].door)
  const memory = acquainted(parts[0].foes ?? [], hero, KNOWS)
  beginRun(memory, hero)
  const keeper = { random: turn * 77 + 5 }
  const bot = createBot(
    run,
    LEVELS.player,
    keeper,
    false,
    undefined,
    null,
    memory,
  )
  return {
    game: gameOf(run),
    step(buttons) {
      // It has won, and stands there.
      const isOver = run.at !== room || isWon(run.rooms[run.at])
      stepRun(run, isOver ? buttons : { ...buttons, ...bot.input() })
    },
    steps: 1200,
  }
}

/** Which castle, and which room in it. */
const PLACES = {
  toadstools: [7, 3],
  splitPantry: [4, 2],
  giantTable: [4, 3],
  cellarBend: [3, 3],
  toothyPassage: [3, 2],
  flueClimb: [5, 2],
  wickWalk: [7, 2],
  scullery: [5, 6],
} as const

export const belowFilms: Record<string, () => Scene> = Object.fromEntries(
  Object.entries(PLACES).map(([name, [turn, room]]) => [
    `below-${name}`,
    () => below(turn, room),
  ]),
)
