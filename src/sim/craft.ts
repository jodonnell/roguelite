import type { Foe } from "./foes/foe"
import type { Hero } from "./hero"
import type { Blow, Harm } from "./heroes/knacks/knack"
import type { Moving } from "./heroes/styles/style"
import type { Shot } from "./shots"
import type { Run } from "./state"
import type { Stats } from "./stats"
import { allWays, type Craft, type CraftName } from "./weapons/ways"
import type { Way } from "./weapons/ways/way"

/*
 * Tells the weapon in the hero's hand what happens, if it has a way of its own. The
 * rules call these, and know nothing of what any of them does.
 */

/** Which of them it is, only the way itself needs to know. */
const wayOf = (name: CraftName) => allWays()[name] as Way<Craft>

/** What the weapon keeps, which is new as soon as that is another one. */
export const craftIn = <Name extends CraftName>(
  hero: Pick<Hero, "craft">,
  name: Name,
) => {
  if (hero.craft?.of !== name) hero.craft = wayOf(name).create()
  return hero.craft as Extract<Craft, { of: Name }>
}

/** A blow of the hero's begins, whichever that is. */
export const beginCraft = (now: Moving, isPlunge: boolean) => {
  const { way: name } = now.stats
  if (name) wayOf(name).begins?.(craftIn(now.hero, name), now, isPlunge)
}

/** What the hero hangs from may still change where it goes. */
export const towByCraft = (now: Moving) => {
  const { way: name } = now.stats
  if (name) wayOf(name).tows?.(craftIn(now.hero, name), now)
}

/**
 * What the weapon makes of the blow that the hero strikes just now, on top of all that
 * the hero makes of it.
 */
export const layCraft = ({ craft }: Hero, stats: Stats): Stats => {
  const { way: name } = stats
  if (!name || craft?.of !== name) return stats
  const changed = wayOf(name).change?.(craft, stats)
  return changed ? { ...stats, ...changed, isLaid: true } : stats
}

/** Once in each swing, as it begins to hit. */
export const cutWithCraft = (run: Run) => {
  const now = active(run)
  now?.way.cuts?.(now.state, run)
}

const active = ({ hero, stats: { way }, ending }: Run) =>
  way && ending !== "fallen"
    ? { state: craftIn(hero, way), way: wayOf(way) }
    : null

export const stepCraft = (run: Run) => {
  const now = active(run)
  now?.way.step?.(now.state, run)
}

export const moveCraft = (run: Run) => {
  const now = active(run)
  now?.way.enteredRoom?.(now.state, run)
}

export const changeByCraft = (run: Run, blow: Blow) => {
  const now = active(run)
  now?.way.strike?.(now.state, run, blow)
}

export const tellCraftHit = (run: Run, blow: Blow) => {
  const now = active(run)
  now?.way.hit?.(now.state, run, blow)
}

export const tellCraftFelled = (run: Run, foe: Foe) => {
  const now = active(run)
  now?.way.felled?.(now.state, run, foe)
}

/** Whether the weapon takes a harm for the hero. */
export const takeByCraft = (run: Run, harm: Harm): boolean => {
  const now = active(run)
  return now?.way.takes?.(now.state, run, harm) ?? false
}

/** What the weapon leaves of a harm to the hero. */
export const softenByCraft = (run: Run, damage: number): number => {
  const now = active(run)
  return now?.way.softens?.(now.state, run, damage) ?? damage
}

export const tellCraftHurt = (run: Run, harm: Harm) => {
  const now = active(run)
  now?.way.hurt?.(now.state, run, harm)
}

/** Whether the weapon deals with a shot in a way of its own. */
export const meetByCraft = (run: Run, shot: Shot): boolean => {
  const now = active(run)
  return now?.way.meets?.(now.state, run, shot) ?? false
}
