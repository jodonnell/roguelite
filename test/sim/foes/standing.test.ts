import { expect, it } from "vitest"
import { statsOf } from "@/src/sim/heirs"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { partOfLord, parts } from "@/src/sim/parts"
import type { RoomName } from "@/src/sim/rooms"
import { stepRun } from "@/src/sim/run"
import { kindOf } from "@/src/sim/stepFoes"
import { outfitFor } from "@/test/bot/measure"
import { createOneThing, lordsHalls } from "@/test/bot/oneThing"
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
const SEEDS = [1, 2]
/** Of two fights of each hero. */
const BY_CHANCE = 3
/** These still fall to it. Take each out of here once it doesn't. */
const TOO_DULL: readonly RoomName[] = ["bellChamber", "longTable", "organLoft"]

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

it.each(lordsHalls().filter((hall) => !TOO_DULL.includes(hall)))(
  "%s isn't won by standing there and striking",
  (hall) => {
    const winners = (Object.keys(heroes) as HeroName[]).flatMap((hero) =>
      SEEDS.filter((seed) => wins(hall, hero, seed)).map(() => hero),
    )
    expect(winners.length, winners.join()).toBeLessThanOrEqual(BY_CHANCE)
  },
)
