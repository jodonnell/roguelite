import { describe, expect, it } from "vitest"
import { createBot, type Level } from "@/test/bot/bot"
import { type Ringer } from "@/src/sim/ringers"
import { statsOf } from "@/test/sim/grown"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { parts } from "@/src/sim/parts"
import { type QuirkName, quirks } from "@/src/sim/quirks"
import { seedRandom } from "@/src/sim/random"
import { startRun, stepRun } from "@/src/sim/run"

/*
 * A bot plays each quirk from the first room to the boss and past it, so that none
 * makes a run impossible. It can't fall, and hits hard, as only the way counts. Two
 * go at once, on one ringer. This takes long, so that the pairs are shared out among a
 * few files, which run side by side.
 */

/** It thinks seldom, and so plays badly but fast. */
const SLEEPY: Level = {
  reaction: 21,
  thinksEvery: 24,
  slips: 0.1,
  overlooks: 0.4,
  misjudges: 30,
  tricks: 0,
  care: 1,
  isHurried: true,
}
const STRONG = 10
/** Whoever isn't through by then, or out of a room, has got stuck. */
const LONGEST = 10 * 60 * STEPS_PER_SECOND
const LONGEST_IN_ROOM = 2 * 60 * STEPS_PER_SECOND
/**
 * The bot has its own troubles, as it knows little of furniture. It gets stuck in one
 * castle of eight, and with some quirks in every other, but not in all of so many. With
 * fewer, somebody has to look for other castles whenever they are drawn in another way.
 */
const CASTLES = 6

const names = Object.keys(quirks) as QuirkName[]
const heroNames = Object.keys(heroes) as HeroName[]
const half = Math.ceil(names.length / 2)
const pairs = names.slice(0, half).map((quirk, i) => ({
  quirk,
  second: names[half + i] as QuirkName | undefined,
  hero: heroNames[i % heroNames.length],
  random: i,
}))

const FILES = 4

const canWin = (ringer: Ringer, random: number): boolean => {
  const stats = statsOf(ringer, {})
  stats.damage *= STRONG
  // Each castle ends with another part, and the boss of it.
  const part = random % parts.length
  const run = startRun({ random, ringer, stats, color: 0, part, last: part })
  const bot = createBot(run, SLEEPY, { random: seedRandom(random) })
  let room = run.at
  let since = 0
  while (!run.ending && run.step < LONGEST) {
    if (run.at !== room) {
      room = run.at
      since = run.step
    }
    if (run.step - since > LONGEST_IN_ROOM) return false
    run.hero.health = stats.health
    stepRun(run, bot.input())
  }
  return run.ending === "won"
}

/**
 * Those of the pairs that are for one of the files, from 0 on. If a castle isn't won, the
 * test is tried again with the next one, so that each castle has its own time.
 */
export const testCastles = (file: number) => {
  describe("a castle can be won", () => {
    it.for(pairs.filter((_, i) => i % FILES === file))(
      "by a $hero with $quirk and $second",
      { retry: CASTLES - 1 },
      ({ random, ...ringer }, { task }) => {
        const tried = task.result?.retryCount ?? 0
        const named = { name: "Wren Vellum", ...ringer }
        expect(canWin(named, random + tried * 50)).toBe(true)
      },
    )
  })
}
