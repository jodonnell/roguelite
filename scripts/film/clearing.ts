import type { HeroName } from "@/src/sim/heroes"
import type { RoomName } from "@/src/sim/rooms"
import { stepRun } from "@/src/sim/run"
import { createBot, LEVELS } from "../../test/bot/bot"
import { gameWith } from "../sheets/hands"
import { runInRoom } from "../sheets/runs"
import type { Scene } from "./scenes"

/* A bot clears a room, for `npm run film cleared`: in time, and after all of it is gone. */

type Take = Readonly<{
  room: RoomName
  hero: HeroName
  seed: number
  /** So many steps of it have gone by more than it has fought. */
  late?: number
  /** So many steps are seen before the last blow, and after it. */
  before?: number
  after?: number
}>

const LONGEST = 90 * 60

const fight = ({ room, hero, seed, late = 0 }: Take) => {
  const run = runInRoom(room, hero, seed)
  run.hero.health = run.stats.health = 4000
  run.gold = 214
  run.hasMap = true
  const bot = createBot(run, LEVELS.expert, { random: seed })
  let isLate = false
  return {
    run,
    step() {
      stepRun(run, bot.input())
      const { clearing } = run.rooms[run.at]
      if (!clearing || clearing.began === null || isLate) return
      clearing.began -= late
      isLate = true
    },
  }
}

const cleared = (take: Take): Scene => {
  const { before = 200, after = 130 } = take
  const first = fight(take)
  let count = 0
  while (!first.run.rooms[first.run.at].clearing?.isDone && count < LONGEST) {
    first.step()
    count += 1
  }
  const { run, step } = fight(take)
  return {
    game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
    step,
    skips: Math.max(0, count - before),
    steps: Math.min(count, before) + after,
  }
}

export const clearedFilms: Readonly<Record<string, () => Scene>> = {
  "cleared-quick": () =>
    cleared({ room: "twoStairs", hero: "bellguard", seed: 3 }),
  "cleared-slow": () =>
    cleared({ room: "fineDesk", hero: "magpie", seed: 4, late: 9000 }),
  "cleared-wheel": () =>
    cleared({
      room: "toadstools",
      hero: "foxglove",
      seed: 5,
      late: 900,
      before: 420,
    }),
}
