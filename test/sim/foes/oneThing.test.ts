import { expect, it } from "vitest"
import { statsOf } from "@/src/sim/heirs"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { partOfLord, parts } from "@/src/sim/parts"
import type { RoomName } from "@/src/sim/rooms"
import { stepRun } from "@/src/sim/run"
import { kindOf } from "@/src/sim/stepFoes"
import { outfitFor } from "@/test/bot/measure"
import {
  createOneThing,
  lordsHalls,
  type OneThing,
  oneThings,
} from "@/test/bot/oneThing"
import { atBoss } from "../play"

/*
 * Hands that do only one thing, and never look at what a lord does, hardly ever win.
 * Each lord that there is comes here by itself. For more of them, and for how long they
 * last: `npm run judge plain hands`.
 */

const LORDS = lordsHalls()
const HEROES = Object.keys(heroes) as HeroName[]
/** About what a family has spent when it gets to each part, and a little more. */
const SPENT = [3500, 5000, 7000, 10_000, 12_000]
const LONGEST = 3 * 60 * STEPS_PER_SECOND
/** Of all heroes. */
const HARDLY_EVER = 1

const wins = (
  hall: RoomName,
  hero: HeroName,
  what: OneThing,
  seed: number,
): boolean => {
  const heir = { name: "Wren", hero, quirk: "storyteller" } as const
  // One has no part of his own. He is found in the last.
  const at = partOfLord(hall)
  const part = at < 0 ? parts.length - 1 : at
  const stats = statsOf(heir, outfitFor(SPENT[part], seed), { worn: {} })
  const run = atBoss(hall, { heir, seed, stats, part })
  const hands = createOneThing(run, what)
  const lordsLeft = () =>
    run.rooms[run.castle.boss].foes.some(({ kind }) => kindOf(kind).isBoss)
  while (!run.ending && lordsLeft() && run.step < LONGEST) {
    stepRun(run, hands.input())
  }
  return run.ending !== "fallen" && !lordsLeft()
}

const cases = LORDS.flatMap((hall) =>
  oneThings.map((what) => [hall, what] as const),
)

it.each(cases)("%s isn't won by hands that only do this: %s", (hall, what) => {
  const winners = HEROES.filter((hero, i) =>
    // Who wins once may have been lucky.
    [1 + i, 101 + i].every((seed) => wins(hall, hero, what, seed)),
  )
  expect(winners.length, winners.join()).toBeLessThanOrEqual(HARDLY_EVER)
})
