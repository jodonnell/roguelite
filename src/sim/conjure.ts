import { holdStill } from "./body"
import type { GameEvent } from "./events"
import { gainOf } from "./finds/themes"
import { blowStats } from "./hero"
import { type SpellName, spells } from "./spells"
import { type Deed, effortOf, type HeldSpell, type Spell } from "./spells/spell"
import type { Run } from "./state"
import { blowPages, isGiven } from "./tricks/pages"

/*
 * Casts the spells that heroes find on their way, one at a time. They come on top
 * of what a hero can do by itself, and it has to fight for each cast: only blows
 * with its weapon bring the next one nearer.
 */

/** For how many steps the hero is seen to cast. */
const CONJURING_STEPS = 9

const spellOf = (name: SpellName): Spell => spells[name]

/** A spell as it is found: ready to be tried. */
export const freshSpell = (name: SpellName): HeldSpell => ({
  name,
  effort: spellOf(name).cost,
})

/** How many casts the hero has ready, with the part of the next one. */
export const castsOf = ({ spell }: Pick<Run, "spell">): number =>
  spell ? spell.effort / spellOf(spell.name).cost : 0

const say = (run: Run, spell: SpellName, deed: Deed) => {
  const { x, y, height } = run.hero
  run.events.push({
    type: "spell",
    spell,
    deed,
    x,
    y: y - height / 2,
    reach: 0,
  })
}

export const castFound = (run: Run) => {
  const { hero, spell } = run
  if (!spell || hero.conjureWait === 0) return
  const { cost, cast, isReflex } = spellOf(spell.name)
  // A hurt and a knack leave the hands free for no more than a reflex.
  const isAble =
    hero.move === "free" ||
    (isReflex && (hero.move === "hurt" || hero.move === "knack"))
  if (!isAble || run.ending) return
  hero.conjureWait = 0
  const isFree = isGiven(run)
  if ((!isFree && spell.effort < cost) || !cast(run)) {
    say(run, spell.name, "failed")
    return
  }
  if (!isFree) spell.effort -= cost
  hero.hasCast = true
  blowPages(run)
  hero.conjuring = CONJURING_STEPS
  say(run, spell.name, "cast")
}

/** What one hit of the blow that the hero is at brings. One that is held back takes longer. */
export const effortOfBlow = ({ hero, stats }: Run) =>
  effortOf(blowStats(hero, stats)) + hero.charge / stats.cuts

/** Counts the blows among what has just happened towards the next cast. */
export const chargeSpell = (
  run: Run,
  events: readonly GameEvent[],
  effort = effortOfBlow(run),
) => {
  const { spell, stats } = run
  if (!spell) return
  const hits = events.filter(({ type }) => type === "foeHit").length
  const gain = 1 + gainOf(run, "spells")
  const before = Math.floor(castsOf(run))
  const most = spellOf(spell.name).cost * stats.casts
  spell.effort = Math.min(most, spell.effort + hits * effort * gain)
  if (Math.floor(castsOf(run)) > before) say(run, spell.name, "ready")
}

/** Has the next cast ready at once. */
export const readySpell = (run: Run) => {
  const { spell, stats } = run
  if (!spell) return
  const { cost } = spellOf(spell.name)
  const before = Math.floor(castsOf(run))
  spell.effort = Math.min(cost * stats.casts, spell.effort + cost)
  if (Math.floor(castsOf(run)) > before) say(run, spell.name, "ready")
}

/** What was conjured goes on, whatever the hero holds by now. */
export const stepConjured = (run: Run) => {
  for (const thing of run.conjured) {
    holdStill(thing)
    thing.age += 1
    if (spellOf(thing.spell).step(run, thing)) continue
    run.conjured = run.conjured.filter((other) => other !== thing)
  }
}

/** Lets a spell that is ready see all that has happened in this step. */
export const watchSpell = (run: Run) => {
  const { spell } = run
  if (!spell || run.ending || castsOf(run) < 1) return
  spellOf(spell.name).watch?.(run)
}
