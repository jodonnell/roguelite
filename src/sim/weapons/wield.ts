import type { HeroKind } from "@/src/sim/heroes/hero"
import { PLAIN_WEAPON, type Stats } from "@/src/sim/stats"
import type { Weapon } from "./weapon"

/**
 * What a hero is good and bad at with a weapon that it has found. The weapon says
 * what a plain blow with it is and which trick it has, and the hero's hand how strongly,
 * how fast and how far. What the hero does with that is its own: see `heroes/styles/`.
 */
export const wield = (
  { stats, hand: { strength, tempo, arm } }: HeroKind,
  weapon: Weapon,
): Stats => {
  const held = { ...stats, ...PLAIN_WEAPON, ...weapon.stats }
  return {
    ...held,
    isFound: true,
    damage: held.damage * strength,
    push: held.push * strength,
    reach: Math.round(held.reach * arm),
    windup: Math.max(1, Math.round(held.windup * tempo)),
    recovery: Math.max(1, Math.round(held.recovery * tempo)),
  }
}
