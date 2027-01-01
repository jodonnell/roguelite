import type { HeroName } from "./heroes"
import { allKnacks, type KnackState } from "./heroes/knacks"
import type { Blow, Harm, Knack } from "./heroes/knacks/knack"
import type { Foe } from "./foes/foe"
import {
  changeByCraft,
  tellCraftFelled,
  tellCraftHit,
  tellCraftHurt,
  takeByCraft,
} from "./craft"
import { startMove } from "./hero"
import type { Run } from "./state"
import type { Stats } from "./stats"

/*
 * Tells the hero's knack what happens, and its weapon. The rules call these, and know
 * nothing of what any knack does.
 */

/** Which of the knacks it is, only the knack itself needs to know. */
const kindOf = (name: HeroName) => allKnacks()[name] as Knack<KnackState>

export const createKnack = (name: HeroName, stats: Stats): KnackState =>
  kindOf(name).create(stats)

const active = ({ hero, ending }: Run) =>
  hero.knack && !ending
    ? { state: hero.knack, knack: kindOf(hero.knack.of) }
    : null

type Told = "step" | "move" | "after" | "landed" | "enteredRoom"

export const tellKnack = (run: Run, what: Told) => {
  const now = active(run)
  // Nothing would ever end its move once the run is over.
  if (!now && run.hero.move === "knack") startMove(run.hero, "free")
  now?.knack[what]?.(now.state, run)
}

export const changeBlow = (run: Run, blow: Blow) => {
  if (blow.kind === "find") return
  changeByCraft(run, blow)
  const now = active(run)
  now?.knack.strike?.(now.state, run, blow)
}

/** Nor is a knack told of what comes of a blow to a copy, as that is worth nothing. */
export const tellHit = (run: Run, blow: Blow) => {
  if (blow.kind === "find") return
  tellCraftHit(run, blow)
  if (blow.foe.isCopy) return
  const now = active(run)
  now?.knack.hit?.(now.state, run, blow)
}

export const tellFelled = (run: Run, foe: Foe) => {
  if (foe.isCopy) return
  tellCraftFelled(run, foe)
  const now = active(run)
  now?.knack.felled?.(now.state, run, foe)
}

export const takesHarm = (run: Run, harm: Harm): boolean => {
  const now = active(run)
  return !!now?.knack.takes?.(now.state, run, harm) || takeByCraft(run, harm)
}

/** The hero has run into a foe that does nothing to it now. */
export const tellMet = (run: Run, foe: Foe) => {
  const now = active(run)
  if (run.hero.safeSteps === 0) now?.knack.meets?.(now.state, run, foe)
}

export const tellHurt = (run: Run, harm: Harm) => {
  tellCraftHurt(run, harm)
  const now = active(run)
  now?.knack.hurt?.(now.state, run, harm)
}
