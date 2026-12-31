import { describe, expect, it } from "vitest"
import { createBot, type Level } from "@/test/bot/bot"
import { type Heir } from "@/src/sim/heirs"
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
 * go at once, on one heir. This takes long, so that the pairs are shared out among a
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
 * The bot has its own troubles, as it knows little of furniture. So it may get stuck
 * now and then, but not in all of so many castles.
 */
const CASTLES = 3
/** Whose bot gets lost in the first ones, which takes long, begins with a later one. */
const BEGINS_AT: Partial<Record<QuirkName, number>> = {
  exaggerates: 2,
  hatLover: 3,
  holeInPocket: 8,
  hearsWaltz: 6,
  knocksFirst: 1,
  lateShadow: 3,
  featherlight: 2,
  greenFingers: 4,
  goose: 2,
}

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

const canWin = (heir: Heir, random: number): boolean => {
  const stats = statsOf(heir, {})
  stats.damage *= STRONG
  // Each castle ends with another part, and the boss of it.
  const part = random % parts.length
  const run = startRun({ random, heir, stats, color: 0, part, last: part })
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

/** Those of the pairs that are for one of the files, from 0 on. */
export const testCastles = (file: number) => {
  describe("a castle can be won", () => {
    it.each(pairs.filter((_, i) => i % FILES === file))(
      "by a $hero with $quirk and $second",
      ({ random, ...heir }) => {
        const named = { name: "Wren Vellum", ...heir }
        const from = BEGINS_AT[heir.quirk] ?? 0
        const tries = Array.from(
          { length: CASTLES },
          (_, i) => random + (from + i) * 50,
        )
        expect(tries.some((castle) => canWin(named, castle))).toBe(true)
      },
    )
  })
}
