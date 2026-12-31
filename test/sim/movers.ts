import { type HeroName, heroes } from "@/src/sim/heroes"
import type { Stats } from "@/src/sim/stats"

/** Somebody who gets around as one or more of the heroes do. */
export type Mover = Readonly<{ name: HeroName; stats: Stats }>

/** What runs, jumps or steers less well gets to fewer places, and so does what falls sooner. */
const isAsGood = (one: Stats, other: Stats) =>
  one.speed >= other.speed &&
  one.jumpSpeed >= other.jumpSpeed &&
  one.airControl >= other.airControl &&
  one.gravity <= other.gravity

/** Without a jump in the air or a hold on walls, so that nobody needs those. */
const plain = (name: HeroName): Mover => ({
  name,
  stats: {
    ...heroes[name].stats,
    airJumps: 0,
    floatSpeed: null,
    clings: false,
  },
})

/**
 * The heroes that have a hard time getting around, each in a way of its own. All
 * others get wherever one of these does.
 */
export const movers: readonly Mover[] = (Object.keys(heroes) as HeroName[])
  .map(plain)
  .filter(({ stats: one }, i, all) =>
    all.every(({ stats: other }, j) => {
      const isBetter = isAsGood(one, other)
      // Of two that are the same, the first stays.
      return i === j || !isBetter || (isAsGood(other, one) && i < j)
    }),
  )

/** Who of these gets to no more places than this hero does. */
export const moverFor = (hero: HeroName): Mover => {
  const { stats } = plain(hero)
  const mover = movers.find(({ stats: other }) => isAsGood(stats, other))
  if (!mover) throw new Error(`Nobody moves as the ${hero} does`)
  return mover
}
