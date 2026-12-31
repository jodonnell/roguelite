import type { Stats } from "./stats"

/*
 * A family begins weak, whichever hero it sends: with half the health, two thirds of
 * the damage, and a third more taken by each hit. What it buys makes up for that, and
 * then for more. Each hero still differs from the others as its file says.
 */

export type Strength = Readonly<{ health: number; might: number; harm: number }>

export const BORN: Strength = { health: 0.5, might: 0.67, harm: 4 / 3 }

/** Not even the slightest begins with less: two ordinary hits don't fell it. */
const LEAST_HEALTH = 45

/** Takes a hero to where its family begins. */
export const beginWeak = (stats: Stats, { health, might, harm }: Strength) => {
  const least = Math.min(stats.health, LEAST_HEALTH)
  stats.health = Math.max(least, Math.round(stats.health * health))
  stats.might *= might
  stats.harm *= harm
}

/** Puts the might of a family into all that its hero strikes with. */
export const putMightIn = (stats: Stats) => {
  stats.damage *= stats.might
  stats.fireflyDamage *= stats.might
  stats.beeDamage *= stats.might
  stats.doorDamage *= stats.might
}
