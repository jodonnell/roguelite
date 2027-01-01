import { enterRoom } from "@/src/sim/doors"
import { statsOf } from "@/src/sim/ringers"
import type { HeroName } from "@/src/sim/heroes"
import { partOfLord, parts } from "@/src/sim/parts"
import { seedRandom } from "@/src/sim/random"
import type { RoomName } from "@/src/sim/rooms"
import { startRun, stepRun } from "@/src/sim/run"
import { createBot, LEVELS } from "../../test/bot/bot"
import { outfitFor } from "../../test/bot/measure"
import { enterBoss } from "../../test/sim/play"
import { gameWith } from "../sheets/hands"
import type { Scene } from "./stage"

/*
 * The doorward against each lord, as a bot fights it: for `npm run film ward-`. It gets
 * up again, so that all of it is seen, and `ward-...-late` begins with the last crack.
 */

type How = Readonly<{
  spent: number
  hero: HeroName
  seed?: number
  cracks?: number
  steps?: number
}>

export const fight = (
  lord: RoomName,
  { spent, hero, seed = 1000, cracks = 0, steps = 1100 }: How,
): Scene => {
  const ringer = { name: "Wren", hero, quirk: "storyteller" } as const
  const levels = outfitFor(spent, seed)
  // One lord has no part of his own. He is found in the last.
  const of = partOfLord(lord)
  const part = of < 0 ? parts.length - 1 : of
  const run = startRun({
    color: 0,
    random: seed,
    ringer,
    levels,
    stats: statsOf(ringer, levels, { worn: {} }),
    part,
    last: part,
    lord: of < 0 ? undefined : lord,
  })
  const { boss, rooms } = run.castle
  if (of < 0) enterBoss(run, lord)
  else enterRoom(run, boss, rooms[boss].exits[0].door)
  const bot = createBot(run, LEVELS.decent, { random: seedRandom(seed + 7) })
  const step = () => {
    stepRun(run, bot.input())
    if (!run.ending) run.hero.health = run.stats.health
  }
  const { foes } = run.rooms[run.at]
  for (let i = 0; foes[0].cracks < cracks && i < 9000; i += 1) step()
  const game = gameWith({ name: "run", run, isPaused: false, bought: [] })
  return { game, steps, step, skips: cracks > 0 ? 0 : 60 }
}

export const LORDS = {
  crab: { lord: "bellChamber", spent: 2000 },
  pair: { lord: "organLoft", spent: 3500 },
  hen: { lord: "dryingLoft", spent: 5000 },
  drawer: { lord: "topDrawer", spent: 5000 },
  weight: { lord: "weighHouse", spent: 7000 },
  groom: { lord: "longRoofs", spent: 7000 },
  clerk: { lord: "recordHall", spent: 10_000 },
  nobody: { lord: "underTheBed", spent: 12_000 },
} as const

/** One hero against each of them, by names that begin with this word. */
export const fightsOf = (
  hero: HeroName,
  word: string,
): Readonly<Record<string, () => Scene>> =>
  Object.fromEntries(
    Object.entries(LORDS).flatMap(([name, { lord, spent }]) => [
      [`${word}-${name}`, () => fight(lord, { spent, hero })],
      [`${word}-${name}-late`, () => fight(lord, { spent, hero, cracks: 2 })],
    ]),
  )

export const doorwardFights = fightsOf("doorward", "ward")
