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
import { takeWeapon } from "@/src/sim/stands"
import type { Run } from "@/src/sim/state"
import { type WeaponName, weapons } from "@/src/sim/weapons"
import { atBoss } from "../sim/play"
import { HANDS } from "./hands"
import { watch } from "./watch"

/*
 * Every lord, met with all kinds of weapons, spells, finds and candles at once, and
 * with another weapon every few seconds. What it repeats, weighs or sweeps away has
 * to be able to be anything.
 */

const LORDS = (Object.keys(rooms) as RoomName[]).filter(
  (name) => rooms[name].kind === "boss",
)
const FIGHTS = 3
const STEPS = 900
const NEXT_WEAPON_AFTER = 180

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
  return { keeper, run, arms: [1, 2, 3, 4, 5].map(() => oneOf(weapons)) }
}

const step = (run: Run, arms: readonly WeaponName[], input: Input) => {
  const { hero, rooms: all, at, step: now } = run
  if (now % NEXT_WEAPON_AFTER === 0 && hero.move === "free" && !run.ending) {
    const weapon = arms[(now / NEXT_WEAPON_AFTER) % arms.length]
    const { isGrounded, health } = hero
    all[at].stands = [{ weapon, x: hero.x, y: hero.y }]
    Object.assign(hero, { isGrounded: true, takeWait: 1 })
    takeWeapon(run)
    run.stats.health = 1e5
    Object.assign(hero, { isGrounded, health })
  }
  stepRun(run, input)
}

it.each(LORDS)("the lord of %s takes whatever it is fought with", (hall) => {
  // Others go to each lord, so that all heroes have a turn.
  const first = LORDS.indexOf(hall) * FIGHTS
  for (let seed = first; seed < first + FIGHTS; seed += 1) {
    const { keeper, run, arms } = begin(hall, seed)
    const hands = HANDS[seed % 4 === 0 ? "expert" : "mashing"](keeper, run)
    const inputs: Input[] = []
    const watcher = watch(run)
    while (inputs.length < STEPS && !run.ending) {
      const input = hands(run)
      inputs.push(input)
      step(run, arms, input)
      watcher.look()
    }
    // The weapons here are made from nothing.
    const troubles = watcher
      .troubles()
      .filter(({ what }) => !what.startsWith("a weapon lost"))
    expect({ seed, troubles }).toEqual({ seed, troubles: [] })
    const again = begin(hall, seed)
    for (const input of inputs) step(again.run, again.arms, input)
    expect(JSON.stringify(again.run) === JSON.stringify(run)).toBe(true)
  }
})
