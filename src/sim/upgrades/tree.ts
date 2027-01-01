import { eggOf } from "./eggs"
import type { HeroName } from "@/src/sim/heroes"
import { type Levels, type UpgradeName, upgrades } from "./index"
import type { Branch, Need, Plume, Upgrade } from "./upgrade"

/*
 * How the upgrades hang together: each is on a branch, and grows out of the one before
 * it there. So the tail is small at first, and gets larger where the family goes.
 */

/** The plumes of the tail from the left to the right, and what each stands for. */
export const PLUMES: Readonly<Record<Plume, string>> = {
  gold: "Gold",
  finds: "Spells",
  dash: "Dashing",
  strike: "Striking",
  plunge: "Jumping",
  hide: "Toughness",
  life: "Health",
}

/** How far the one before it has to be lit for most. */
const LIT_FIRST = 2

/**
 * What lies farther out is dearer than it says itself, and so is each further step of the
 * same thing. Nothing else changes a price, so one can see it coming and save for it.
 */
const FARTHER = 0.08
const FURTHER = { each: 0.15, steeper: 1.3 }

const names = Object.keys(upgrades) as UpgradeName[]
const upgradeOf = (name: UpgradeName): Upgrade => upgrades[name]

export const branchOf = (name: UpgradeName): Branch => upgradeOf(name).branch

/** The only hero that an upgrade changes, or null if it is for all. */
export const heroOf = (name: UpgradeName): HeroName | null => {
  const branch = branchOf(name)
  return branch in PLUMES ? null : (branch as HeroName)
}

/** What the next step of an upgrade costs, for whoever has so many of them. */
export const priceOf = (name: UpgradeName, level: number): number => {
  const { cost, growth, place } = upgradeOf(name)
  const farther = 1 + FARTHER * place ** 2
  const further = 1 + FURTHER.each * level ** FURTHER.steeper
  return Math.round(cost * growth ** level * farther * further)
}

/** Whether a ringer of this kind can be born into a family that has bought this. */
export const isAtHome = (levels: Levels, hero: HeroName): boolean => {
  const egg = eggOf(hero)
  return egg === null || (levels[egg] ?? 0) > 0
}

/** The upgrades of a branch, the one that is next to the hen first. */
export const namesIn = (branch: Branch): UpgradeName[] =>
  names
    .filter((name) => branchOf(name) === branch)
    .sort((a, b) => upgradeOf(a).place - upgradeOf(b).place)

/** What an upgrade grows out of, or null if that is the hen herself. */
export const beforeOf = (name: UpgradeName): UpgradeName | null => {
  const all = namesIn(branchOf(name))
  return all[all.indexOf(name) - 1] ?? null
}

/** What it waits for, or null if it is open from the start. */
export const needOf = (name: UpgradeName): Need | null => {
  const { needs, hatches } = upgradeOf(name)
  if (needs) return needs
  if (hatches) return null
  const before = beforeOf(name)
  if (before) {
    return {
      type: "before",
      level: Math.min(LIT_FIRST, upgradeOf(before).levels),
    }
  }
  const hero = heroOf(name)
  return hero && { type: "gone", hero }
}
