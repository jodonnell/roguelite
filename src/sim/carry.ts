import { roomsSeen } from "./entrance"
import { findOf } from "./finds"
import { createOdd } from "./quirks/odd"
import type { Run } from "./state"

/*
 * What goes along with the hero from one part of the castle into the next: all that it
 * is, has and knows. What stood in a room of the part before is left there.
 */

/** Of what it lacks, a hero gets this part back on the way. */
const HEALS = 0.5

const heroOf = ({ hero: before, stats }: Run, { hero }: Run): Run["hero"] => ({
  ...hero,
  health: Math.min(
    Math.max(stats.health, before.health),
    before.health +
      Math.ceil(HEALS * Math.max(0, stats.health - before.health)),
  ),
  eggs: before.eggs,
  knack: before.knack,
  held: before.held,
  swings: before.swings,
  soup: before.soup,
  craft: before.craft,
  moths: Math.max(hero.moths, before.moths),
})

/** The quirks go on with what isn't about a room. */
const oddOf = ({ odd }: Run): Run["odd"] => {
  const { isTold, applause, hasHelped, hats, wound, cases } = odd
  return { ...createOdd(), isTold, applause, hasHelped, hats, wound, cases }
}

/** What it wears and carries. What hangs in the next part is settled there. */
const gearOf = ({ gear }: Run): Run["gear"] => ({
  ...gear,
  lying: [],
  due: null,
  powers: { ...gear.powers, lamp: null, flights: [], rolled: [] },
})

const findsOf = ({ finds: before }: Run, { finds }: Run): Run["finds"] => {
  const { has, tallies, saved, restsUntil, wasUp } = before
  // Only who goes through doors comes along to the next part as well, to where the hero is.
  const things = before.things.filter(({ find }) => findOf(find).comesAlong)
  return { ...finds, has, tallies, saved, restsUntil, wasUp, things, at: -1 }
}

const folkOf = ({ folk: before }: Run, { folk }: Run): Run["folk"] => {
  const { known, boons, changed, wards, held, guests, past } = before
  return {
    ...folk,
    known,
    boons,
    changed,
    wards,
    held,
    past: [...past, ...guests.filter(({ hasTold }) => hasTold)],
  }
}

/** What it has learned of hidden rooms, and who got up to come along. */
const hiddenOf = ({ hidden: before }: Run, { hidden }: Run): Run["hidden"] => {
  const { lore, owed, friend } = before
  return { ...hidden, lore, owed, friend: friend && { ...friend, room: -1 } }
}

/** Hands over to a run in the next part, before that is filled. */
export const carryOver = (before: Run, run: Run) => {
  const { stats, levels, weapon, spell, pocket } = before
  const { gold, help, panes, recipe, grudges, step } = before
  const { deeds, candles } = before
  Object.assign(run, {
    hero: heroOf(before, run),
    odd: oddOf(before),
    gear: gearOf(before),
    finds: findsOf(before, run),
    folk: folkOf(before, run),
    hidden: hiddenOf(before, run),
    // What was left behind may be met again, but not what the hero holds.
    unread: run.unread.filter(
      (name) => name !== spell?.name && name !== pocket?.name,
    ),
  })
  Object.assign(run, { stats, levels, weapon, spell, pocket })
  Object.assign(run, { gold, help, panes, recipe, grudges, step })
  // Whoever has grown on the way stays as large.
  run.tricks.youngest = before.tricks.youngest
  run.began = step
  run.seenBefore = before.seenBefore + roomsSeen(before)
  run.candles.cousin.purse = candles.cousin.purse
  run.deeds = {
    ...deeds,
    feats: {
      ...deeds.feats,
      before: null,
      room: { at: run.at, isHurt: false, wasWon: false },
    },
  }
}
