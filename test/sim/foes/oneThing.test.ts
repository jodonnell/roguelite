import { describe, expect, it } from "vitest"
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
import { once } from "@/test/once"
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
/** Of one fight of each hero. */
const HARDLY_EVER = 1
/** So many fights more of each tell whether more than that was chance. */
const MORE = 3
const ROUNDS = Array.from({ length: MORE }, (_, i) => i + 1)
/** And so many of them are still chance. The Organ Loft is won so 12 times in 108. */
const BY_CHANCE = 2

const wins = (
  hall: RoomName,
  hero: HeroName,
  what: OneThing,
  round: number,
): boolean => {
  const seed = 1 + HEROES.indexOf(hero) + round * HEROES.length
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

const winnersOf = once((hall: RoomName, what: OneThing, round: number) =>
  HEROES.filter((hero) => wins(hall, hero, what, round)),
)
const isHardlyEver = (hall: RoomName, what: OneThing) =>
  winnersOf(hall, what, 0).length <= HARDLY_EVER

describe.each(cases)("%s by hands that only do this: %s", (hall, what) => {
  it.each([0, ...ROUNDS])(
    "is fought, and more often if several won, %i",
    (round) => {
      if (round > 0 && isHardlyEver(hall, what)) return
      expect(winnersOf(hall, what, round).length).toBeLessThan(HEROES.length)
    },
  )

  it("isn't won", () => {
    if (isHardlyEver(hall, what)) return
    const winners = [0, ...ROUNDS].flatMap((i) => winnersOf(hall, what, i))
    const most = HARDLY_EVER * (1 + MORE) + BY_CHANCE
    expect(winners.length, winners.join()).toBeLessThanOrEqual(most)
  })
})
