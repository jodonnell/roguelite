import { describe, expect, it } from "vitest"
import { statsOf } from "@/src/sim/heirs"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { partOfLord, parts } from "@/src/sim/parts"
import type { RoomName } from "@/src/sim/rooms"
import { stepRun } from "@/src/sim/run"
import { kindOf } from "@/src/sim/stepFoes"
import { outfitFor } from "@/test/bot/measure"
import { createOneThing, lordsHalls } from "@/test/bot/oneThing"
import { once } from "@/test/once"
import { atBoss } from "../play"

/*
 * Nobody beats a lord by walking up to it and striking, also not with as much health as
 * a player had who did just that, and was bored. `oneThing.test.ts` does more things than
 * this, but with the health of a family that bought a little of all.
 */

const SPENT = [3500, 5000, 7000, 10_000, 12_000]
/** So much more health than that family, and a little more strength. */
const HEALTH = 1.7
const DAMAGE = 1.1
const LONGEST = 2 * 60 * STEPS_PER_SECOND
const HEROES = Object.keys(heroes) as HeroName[]
const SEEDS = [1, 2]
/** Of two fights of each hero. */
const BY_CHANCE = 3
/** More of them than that may have been luck, and these tell. */
const MORE_SEEDS = [3, 4, 5, 6]
/** Of six fights of each. The Bell Chamber is won so in 21 of 108. */
const BY_MORE_CHANCE = 16

const wins = (hall: RoomName, hero: HeroName, seed: number): boolean => {
  const heir = { name: "Wren", hero, quirk: "storyteller" } as const
  const at = partOfLord(hall)
  const part = at < 0 ? parts.length - 1 : at
  const plain = statsOf(heir, outfitFor(SPENT[part], seed), { worn: {} })
  const stats = {
    ...plain,
    health: Math.round(plain.health * HEALTH),
    damage: plain.damage * DAMAGE,
  }
  const run = atBoss(hall, { heir, seed, stats, part })
  const hands = createOneThing(run, "strikes")
  const lordsLeft = () =>
    run.rooms[run.castle.boss].foes.some(({ kind }) => kindOf(kind).isBoss)
  while (!run.ending && lordsLeft() && run.step < LONGEST)
    stepRun(run, hands.input())
  return run.ending !== "fallen" && !lordsLeft()
}

const winnersOf = once((hall: RoomName, seed: number) =>
  HEROES.filter((hero) => wins(hall, hero, seed)),
)
const isByChance = (hall: RoomName) =>
  SEEDS.flatMap((seed) => winnersOf(hall, seed)).length <= BY_CHANCE

describe.each(lordsHalls())("%s", (hall) => {
  it.each(SEEDS)("is fought by all who only stand there and strike, %i", (at) =>
    expect(winnersOf(hall, at).length).toBeLessThan(HEROES.length),
  )

  it.each(MORE_SEEDS)("is fought again if many of them won, %i", (at) => {
    if (isByChance(hall)) return
    expect(winnersOf(hall, at).length).toBeLessThan(HEROES.length)
  })

  it("isn't won by standing there and striking", () => {
    if (isByChance(hall)) return
    const all = [...SEEDS, ...MORE_SEEDS]
    const winners = all.flatMap((seed) => winnersOf(hall, seed))
    expect(winners.length, winners.join()).toBeLessThanOrEqual(BY_MORE_CHANCE)
  })
})
