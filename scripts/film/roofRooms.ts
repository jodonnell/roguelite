import { enterRoom } from "@/src/sim/doors"
import { gridWith, readPicture } from "@/src/sim/rooms/template"
import { rooms } from "@/src/sim/rooms"
import { stepRun } from "@/src/sim/run"
import { createBot, LEVELS } from "../../test/bot/bot"
import { runInRoom } from "../sheets/runs"
import { gameOf, type Scene } from "./stage"

/*
 * A player fights in each room that only the roofs have, with all doors shut. For
 * `npm run film roof-room -- --near=2`.
 */

const PART = 3
const NAMES = [
  "vaneRoof",
  "chimneyRow",
  "bellRopes",
  "dryDock",
  "twinTowers",
  "twoStairs",
  "highNoon",
  "snoringRoof",
] as const

const fight = (name: (typeof NAMES)[number]) => (): Scene => {
  const run = runInRoom(name, "bellguard", 3, PART)
  enterRoom(run, run.at, 1)
  const room = run.rooms[run.at]
  room.grid = gridWith(readPicture(rooms[name]), [])
  const bot = createBot(run, LEVELS.player, { random: 5 })
  return {
    game: gameOf(run),
    step(buttons) {
      // Nobody falls.
      run.hero.health = run.stats.health
      const isOver = room.foes.length === 0
      stepRun(run, isOver ? buttons : { ...buttons, ...bot.input() })
    },
    steps: 900,
  }
}

export const roofRoomFilms: Readonly<Record<string, () => Scene>> =
  Object.fromEntries(NAMES.map((name) => [`roof-room-${name}`, fight(name)]))
