import type { HeroName } from "@/src/sim/heroes"
import type { PLAIN_WEAPON, Stats } from "@/src/sim/stats"

type PlainStat = keyof typeof PLAIN_WEAPON

/** What a weapon says of itself. What it leaves out, it does like a sword. */
type WeaponStats = Omit<Pick<Stats, WeaponStat>, PlainStat> &
  Partial<Pick<Stats, PlainStat>>

/** The stats that go with the weapon. All others stay with the hero. */
type WeaponStat =
  PlainStat | "damage" | "plunge" | "reach" | "windup" | "active" | "recovery"

/** Something to fight with, that is found in a castle. */
export type Weapon = Readonly<{
  name: string
  /** What it does, in at most eight plain words. */
  blurb: string
  /** The one hero who can use it, in its own style. Without one it is never found. */
  hero?: HeroName
  /** It is found from this part of the castle on, and costs what gear of this tier does. */
  tier?: number
  /**
   * What is other than with the hero's own weapon. It leaves out whatever makes the hero:
   * its reach, its rhythm and its strength are its own.
   */
  change?: (own: Stats) => Partial<Stats>
  stats?: Readonly<WeaponStats>
}>
