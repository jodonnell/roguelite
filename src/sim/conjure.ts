import { holdStill } from "./body"
import type { GameEvent } from "./events"
import { gainOf } from "./finds/themes"
import { blowStats } from "./hero"
import { type SpellName, spells } from "./spells"
import {
  type Deed,
  effortOf,
  type HeldSpell,
  type Place,
  type Spell,
} from "./spells/spell"
import type { Run } from "./state"

/*
 * Casts the spells that heroes find on their way. They come on top of what a hero can
 * do by itself, and it has to fight for each cast: only blows with its weapon bring the
 * next one nearer.
 *
 * It can have two: one in the hand, and one in the pocket. With every cast they change
 * places, so that what one has conjured is still there when the other comes. Blows
 * count for the one in the hand until that is full, and then for the other.
 */

/** For how many steps the hero is seen to cast. */
const CONJURING_STEPS = 9

const spellOf = (name: SpellName): Spell => spells[name]

/** A spell as it is found: ready to be tried. */
export const freshSpell = (name: SpellName): HeldSpell => ({
  name,
  effort: spellOf(name).cost,
})

/** How often a spell can be cast by now, with the part of the next time. */
export const castsIn = ({ name, effort }: HeldSpell): number =>
  effort / spellOf(name).cost

/** The same for the one in the hand. */
export const castsOf = ({ spell }: Pick<Run, "spell">): number =>
  spell ? castsIn(spell) : 0

const bothOf = ({ spell, pocket }: Run) =>
  [spell, pocket].filter((held) => held !== null)

/** What is in the pocket comes to the hand. */
const turnOver = (run: Run) => {
  if (run.pocket) [run.spell, run.pocket] = [run.pocket, run.spell]
}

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

/** Casts this one of the two, if it can be. It is in the hand meanwhile. */
const castHeld = (run: Run, held: HeldSpell): boolean => {
  const { cost, cast, isReflex } = spellOf(held.name)
  const { hero } = run
  // A hurt and a knack leave the hands free for no more than a reflex.
  if (hero.move !== "free" && !isReflex) return false
  if (held.effort < cost) return false
  const isInPocket = held === run.pocket
  if (isInPocket) turnOver(run)
  if (!cast(run)) {
    if (isInPocket) turnOver(run)
    return false
  }
  held.effort -= cost
  hero.conjuring = CONJURING_STEPS
  say(run, held.name, "cast")
  turnOver(run)
  return true
}

/** Whether a spell has something to do that can't wait. */
const isDue = (run: Run, { name }: HeldSpell) => !!spellOf(name).isDue?.(run)

/** Both, in the order in which the key tries them. */
const inOrder = (run: Run) =>
  bothOf(run).toSorted((a, b) => Number(isDue(run, b)) - Number(isDue(run, a)))

/** What the key would cast now, and where that would do some good. */
export const aimsNow = (
  run: Run,
): Readonly<{ name: SpellName; places: readonly Place[] }> | null => {
  if (run.ending) return null
  const held = inOrder(run).find((one) => castsIn(one) >= 1)
  if (!held) return null
  return { name: held.name, places: spellOf(held.name).aims(run) }
}

export const castFound = (run: Run) => {
  const { hero, spell } = run
  if (!spell || hero.conjureWait === 0 || run.ending) return
  const both = bothOf(run)
  // The key waits until the hero has its hands free, if there is no reflex.
  const isAble =
    hero.move === "free" ||
    ((hero.move === "hurt" || hero.move === "knack") &&
      both.some(
        (held) =>
          spellOf(held.name).isReflex && (held === spell || isDue(run, held)),
      ))
  if (!isAble) return
  hero.conjureWait = 0
  if (!inOrder(run).some((held) => castHeld(run, held)))
    say(run, spell.name, "failed")
}

/**
 * What one hit of the blow that the hero is at brings. One that is held back takes
 * longer, and one that hit with the tip is over sooner.
 */
export const effortOfBlow = ({ hero, stats }: Run) => {
  const blow = blowStats(hero, stats)
  const { recovery, tipRecovery } = blow
  const rest = hero.isQuick ? (tipRecovery ?? recovery) : recovery
  return effortOf({ ...blow, recovery: rest }) + hero.charge / stats.cuts
}

/** Brings the next cast of a spell nearer. Returns how much of it there was room for. */
const charge = (run: Run, held: HeldSpell, effort: number): number => {
  const before = Math.floor(castsIn(held))
  const most = spellOf(held.name).cost * run.stats.casts
  const taken = Math.min(effort, Math.max(0, most - held.effort))
  held.effort += taken
  if (Math.floor(castsIn(held)) > before) say(run, held.name, "ready")
  return taken
}

/** Counts the blows among what has just happened towards the next cast. */
export const chargeSpell = (
  run: Run,
  events: readonly GameEvent[],
  effort = effortOfBlow(run),
) => {
  const hits = events.filter(({ type }) => type === "foeHit").length
  let left = hits * effort * (1 + gainOf(run, "spells"))
  for (const held of bothOf(run)) left -= charge(run, held, left)
}

/** Has the next cast ready at once, of each spell. */
export const readySpell = (run: Run) => {
  for (const held of bothOf(run)) charge(run, held, spellOf(held.name).cost)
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

/** What was conjured stays behind with a room, and a worn spell is as new. */
export const leaveSpells = (run: Run) => {
  run.conjured = []
  for (const held of bothOf(run)) delete held.cracks
}

/** Lets each spell that is ready see all that has happened in this step. */
export const watchSpells = (run: Run) => {
  if (run.ending) return
  for (const held of bothOf(run)) {
    if (castsIn(held) >= 1) spellOf(held.name).watch?.(run)
  }
}
