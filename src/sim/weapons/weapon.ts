import type { HeroName } from "@/src/sim/heroes"
import type { Stats } from "@/src/sim/stats"

/** Something else for one hero to fight with, which its family has to find and make. */
export type Weapon = Readonly<{
  name: string
  /** What it does, in at most eight plain words. */
  blurb: string
  /** The one hero who can use it, in its own style. */
  hero: HeroName
  /** It is found from this part of the castle on, and costs what gear of this tier does. */
  tier: number
  /**
   * What is other than with the hero's own weapon. It leaves out whatever makes the hero:
   * its reach, its rhythm and its strength are its own.
   */
  change: (own: Stats) => Partial<Stats>
}>
