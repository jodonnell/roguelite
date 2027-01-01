import { expect, it } from "vitest"
import { candleNames } from "@/src/sim/candles"
import { freshSpell } from "@/src/sim/conjure"
import { findNames } from "@/src/sim/finds"
import { statsOf } from "@/src/sim/ringers"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { ideasOf } from "@/src/sim/ideas"
import type { Input } from "@/src/sim/input"
import { type QuirkName, quirks } from "@/src/sim/quirks"
import { draw, type Keeper, pick, seedRandom } from "@/src/sim/random"
import { type RoomName, rooms } from "@/src/sim/rooms"
import { stepRun } from "@/src/sim/run"

import { type SpellName, spells } from "@/src/sim/spells"
import { atBoss } from "../sim/play"
import { rememberedBy, weaponBy } from "./before"
import { HANDS } from "./hands"
import { watch } from "./watch"

/*
 * Every lord, met with all kinds of heroes, spells, finds and candles at once. What it
 * repeats, weighs or sweeps away has to be able to be anything.
 */

const LORDS = (Object.keys(rooms) as RoomName[]).filter(
  (name) => rooms[name].kind === "boss",
)
const FIGHTS = 3
const STEPS = 600

const begin = (hall: RoomName, seed: number) => {
  const keeper: Keeper = { random: seedRandom(seed) }
  const oneOf = <Name extends string>(all: Record<Name, unknown>) =>
    pick(keeper, Object.keys(all) as Name[])
  const heroNames = Object.keys(heroes) as HeroName[]
  const ringer = {
    name: "Wren",
    hero: heroNames[seed % heroNames.length],
    quirk: oneOf<QuirkName>(quirks),
  }
  // Others than its own weapon, and a lord that has ideas and remembers somebody.
  const weapon = weaponBy(seed * 9, ringer.hero)
  const run = atBoss(hall, {
    seed,
    ringer,
    candles: candleNames.filter(() => draw(keeper, 5) === 0),
  })
  run.finds.has = findNames.filter(() => draw(keeper, 12) === 0)
  run.remembered = rememberedBy(seed * 2)
  Object.assign(run, { weapon, stats: statsOf(ringer, {}, { weapon }) })
  run.idea = [null, ...ideasOf(hall)][seed % (ideasOf(hall).length + 1)]
  run.spell = freshSpell(oneOf<SpellName>(spells))
  if (seed % 3 === 0) run.help = { harm: 0.6, pace: 0.7 }
  // It is here to see all that the lord does.
  run.stats.health = 1e5
  run.hero.health = 1e5
  return { keeper, run }
}

// Others go to each lord, so that all heroes have a turn.
const MEETINGS = LORDS.flatMap((hall, lord) =>
  Array.from({ length: FIGHTS }, (_, i) => [hall, lord * FIGHTS + i] as const),
)

it.each(MEETINGS)(
  "the lord of %s takes whoever comes: number %i",
  (hall, seed) => {
    const { keeper, run } = begin(hall, seed)
    const hands = HANDS[seed % 4 === 0 ? "expert" : "mashing"](keeper, run)
    const inputs: Input[] = []
    const watcher = watch(run)
    while (inputs.length < STEPS && !run.ending) {
      const input = hands(run)
      inputs.push(input)
      stepRun(run, input)
      watcher.look()
    }
    const troubles = watcher.troubles()
    expect({ seed, troubles }).toEqual({ seed, troubles: [] })
    const again = begin(hall, seed)
    for (const input of inputs) stepRun(again.run, input)
    expect(JSON.stringify(again.run) === JSON.stringify(run)).toBe(true)
  },
)
