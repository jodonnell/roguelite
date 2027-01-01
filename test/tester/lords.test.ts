import { expect, it } from "vitest"
import { candleNames } from "@/src/sim/candles"
import { freshSpell } from "@/src/sim/conjure"
import { findNames } from "@/src/sim/finds"
import { type HeroName, heroes } from "@/src/sim/heroes"
import type { Input } from "@/src/sim/input"
import { type QuirkName, quirks } from "@/src/sim/quirks"
import { draw, type Keeper, pick, seedRandom } from "@/src/sim/random"
import { type RoomName, rooms } from "@/src/sim/rooms"
import { stepRun } from "@/src/sim/run"
import { type SpellName, spells } from "@/src/sim/spells"
import { atBoss } from "../sim/play"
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
  const heir = {
    name: "Wren",
    hero: heroNames[seed % heroNames.length],
    quirk: oneOf<QuirkName>(quirks),
  }
  const run = atBoss(hall, {
    seed,
    heir,
    candles: candleNames.filter(() => draw(keeper, 5) === 0),
  })
  run.finds.has = findNames.filter(() => draw(keeper, 12) === 0)
  run.spell = freshSpell(oneOf<SpellName>(spells))
  if (seed % 3 === 0) run.help = { harm: 0.6, pace: 0.7 }
  // It is here to see all that the lord does.
  run.stats.health = 1e5
  run.hero.health = 1e5
  return { keeper, run }
}

it.each(LORDS)("the lord of %s takes whoever comes", (hall) => {
  // Others go to each lord, so that all heroes have a turn.
  const first = LORDS.indexOf(hall) * FIGHTS
  for (let seed = first; seed < first + FIGHTS; seed += 1) {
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
  }
})
