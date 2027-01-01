import type { HeroName } from "@/src/sim/heroes"
import type { RoomName } from "@/src/sim/rooms"
import { stepRun } from "@/src/sim/run"
import { createBot, LEVELS } from "../../test/bot/bot"
import { runInRoom } from "../sheets/runs"
import { gameWith } from "../sheets/hands"
import type { Scene } from "./scenes"

/** A bot fights in a room of the last part, from a while after it came in. */
const fight =
  (room: RoomName, hero: HeroName, { after = 60, steps = 300 } = {}) =>
  (): Scene => {
    const run = runInRoom(room, hero, 3, 4)
    const bot = createBot(run, LEVELS.decent, { random: 3 })
    const step = () => {
      run.hero.health = run.stats.health
      stepRun(run, bot.input())
    }
    for (let i = 0; i < after; i += 1) step()
    return {
      game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
      steps,
      step,
    }
  }

export const partFiveFilms: Readonly<Record<string, () => Scene>> = {
  "five-sum": fight("countingRoom", "foxglove"),
  "five-mirror": fight("contraryRoom", "warhorse"),
  "five-days": fight("tornDays", "magpie"),
}
