import { describe, expect, it } from "vitest"
import { createBot, type Level } from "@/test/bot/bot"
import { statsOf } from "@/src/sim/heirs"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { type QuirkName, quirks } from "@/src/sim/quirks"
import { seedRandom } from "@/src/sim/random"
import { rooms } from "@/src/sim/rooms"
import { readPicture } from "@/src/sim/rooms/template"
import { startRun, stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"

/*
 * A bot plays each quirk from the first room to the boss and past it, so that none
 * makes a run impossible. It can't fall, and hits hard, as only the way counts. Two
 * go at once, on one heir. This takes long, so that the pairs are shared out among a
 * few files, which run side by side.
 */

/** It thinks seldom, and so plays badly but fast. */
const SLEEPY: Level = {
  reaction: 21,
  thinksEvery: 16,
  slips: 0.1,
  overlooks: 0.4,
  misjudges: 30,
  care: 1,
}
const STRONG = 6
/** Whoever isn't through by then has got stuck. */
const LONGEST = 10 * 60 * STEPS_PER_SECOND

const names = Object.keys(quirks) as QuirkName[]
const heroNames = Object.keys(heroes) as HeroName[]
const half = Math.ceil(names.length / 2)
const pairs = names.slice(0, half).map((quirk, i) => ({
  quirk,
  second: names[half + i] as QuirkName | undefined,
  hero: heroNames[i % heroNames.length],
  random: i,
}))

/**
 * The first castle from this seed on that the bot can get through. It knows no
 * furniture, and only the dog in the porch lifts one up to the door above it.
 */
const castleFrom = (options: Parameters<typeof startRun>[0]): Run => {
  const run = startRun(options)
  const { template, exits } = run.castle.rooms[run.at]
  const { doors } = readPicture(rooms[template])
  const isOver = exits.some(({ door }) => doors[door].side === "top")
  if (template !== "porch" || !isOver) return run
  return castleFrom({ ...options, random: options.random + FAR })
}
/** The castles of other tries are this far away. */
const FAR = 100

const FILES = 4

/** Those of the pairs that are for one of the files, from 0 on. */
export const testCastles = (file: number) => {
  describe("a castle can be won", () => {
    it.each(pairs.filter((_, i) => i % FILES === file))(
      "by a $hero with $quirk and $second",
      ({ random, ...heir }) => {
        const named = { name: "Wren Vellum", ...heir }
        const stats = statsOf(named, {})
        stats.damage *= STRONG
        const run = castleFrom({ random, heir: named, stats, color: 0 })
        const bot = createBot(run, SLEEPY, { random: seedRandom(random) })
        while (!run.ending && run.step < LONGEST) {
          run.hero.health = stats.health
          stepRun(run, bot.input())
        }
        expect(run.ending).toBe("won")
      },
      30_000,
    )
  })
}
