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
  /** What it does, in one short line. */
  blurb: string
  stats: Readonly<WeaponStats>
}>
