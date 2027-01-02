import { describe, expect, it } from "vitest"
import { debugFamily } from "@/src/sim/debug"
import { outfitOf } from "@/src/sim/gear/wardrobe"
import { statsOf } from "@/src/sim/heirs"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { partOfLord, parts } from "@/src/sim/parts"
import type { RoomName } from "@/src/sim/rooms"
import { stepRun } from "@/src/sim/run"
import { kindOf } from "@/src/sim/stepFoes"
import type { Stats } from "@/src/sim/stats"
import { createOneThing, lordsHalls } from "@/test/bot/oneThing"
import { once } from "@/test/once"
import { atBoss } from "../play"

/*
 * No hero beats a lord by walking up to it and striking, whatever else it can do. Each is
 * judged by itself: nine of them together would hide the one that always wins.
 * `oneThing.test.ts` does more things than this, but with less strength.
 */

const LONGEST = 2 * 60 * STEPS_PER_SECOND
const HEROES = Object.keys(heroes) as HeroName[]
const SEEDS = [1, 2]
/** Whoever has won one of those may have been lucky. These tell. */
const MORE_SEEDS = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
/** Of all those fights so many may be won by chance. */
const BY_CHANCE = 1 / 4

const heirOf = (hero: HeroName) =>
  ({ name: "Wren", hero, quirk: "storyteller" }) as const

type Strength = (hero: HeroName, part: number, seed: number) => Stats
const STRENGTHS: Readonly<Record<string, Strength>> = {
  "as the Debug page has them": (hero, part, seed) => {
    const family = debugFamily({ part, strength: "right", hero }, seed)
    const worn = outfitOf(family.gear)
    return statsOf(heirOf(hero), family.levels, { worn })
  },
  // A player who did just that, and was bored, had bought so much health and strength.
  "as a player had them": (hero) => {
    const plain = heroes[hero].stats
    const health = Math.round(plain.health * 1.17)
    return { ...plain, health, damage: plain.damage * 1.26 }
  },
}

const wins = (
  hall: RoomName,
  strength: string,
  hero: HeroName,
  seed: number,
): boolean => {
  const at = partOfLord(hall)
  const part = at < 0 ? parts.length - 1 : at
  const stats = STRENGTHS[strength](hero, part, seed)
  const run = atBoss(hall, { heir: heirOf(hero), seed, stats, part })
  const hands = createOneThing(run, "strikes")
  const lordsLeft = () =>
    run.rooms[run.castle.boss].foes.some(({ kind }) => kindOf(kind).isBoss)
  while (!run.ending && lordsLeft() && run.step < LONGEST)
    stepRun(run, hands.input())
  return run.ending !== "fallen" && !lordsLeft()
}

const winnersOf = once((hall: RoomName, strength: string, seed: number) =>
  HEROES.filter((hero) => wins(hall, strength, hero, seed)),
)
const suspectsIn = (hall: RoomName, strength: string) =>
  new Set(SEEDS.flatMap((seed) => winnersOf(hall, strength, seed)))

describe.each(lordsHalls())("%s", (hall) => {
  describe.each(Object.keys(STRENGTHS))("with heroes %s", (strength) => {
    it.each(SEEDS)("isn't won by all who only strike, %i", (seed) => {
      const winners = winnersOf(hall, strength, seed)
      expect(winners.length).toBeLessThan(HEROES.length)
    })

    it("is won by no hero who only stands there and strikes", () => {
      for (const hero of suspectsIn(hall, strength)) {
        const all = [...SEEDS, ...MORE_SEEDS]
        const won = all.filter((seed) => wins(hall, strength, hero, seed))
        expect(won.length, hero).toBeLessThanOrEqual(all.length * BY_CHANCE)
      }
    })
  })
})
