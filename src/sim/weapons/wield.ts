import type { HeroKind } from "@/src/sim/heroes/hero"
import { PLAIN_WEAPON, type Stats } from "@/src/sim/stats"
import type { Weapon } from "./weapon"

/**
 * What a hero is good and bad at with a weapon that its family had made. The hero stays as
 * it is, and the weapon says what is other than with its own.
 */
export const wield = (
  { stats, hand: { strength, tempo, arm } }: HeroKind,
  weapon: Weapon,
): Stats => {
  if (weapon.change) {
    return { ...stats, isFound: true, ...weapon.change(stats) }
  }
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

/**
 * The stats as they would be with the hero's own weapon, whatever upgrades and gear have
 * made of them since: a knack is as strong as that.
 */
export const layDown = (
  { stats: own }: HeroKind,
  { change }: Weapon,
  stats: Stats,
): Stats => {
  const back = Object.entries(change?.(own) ?? {}).map(([name, held]) => {
    const stat = name as keyof Stats
    const [was, now] = [own[stat], stats[stat]]
    const isPart =
      typeof was === "number" && typeof now === "number" && Number(held) !== 0
    return [stat, isPart ? (now * was) / Number(held) : was]
  })
  return { ...stats, ...(Object.fromEntries(back) as Partial<Stats>) }
}
