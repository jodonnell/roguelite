import type { Way } from "./way"

/*
 * The soup ladle is light while there is nothing in it, and gets slower with each
 * helping. `soup.ts` says what becomes of the soup.
 */

export type LadleCraft = {
  of: "ladle"
  /** How much was in it as this blow began, as a part of what it holds. */
  full: number
}

/** What is left of its times while it is empty. */
const LIGHT = 0.6

export const ladle: Way<LadleCraft> = {
  create: () => ({ of: "ladle", full: 0 }),
  begins(state, { hero, stats }) {
    state.full = hero.soup / Math.max(1, stats.ladleful)
  },
  change({ full }, { windup, recovery }) {
    const pace = LIGHT + (1 - LIGHT) * full
    return {
      windup: Math.max(1, Math.round(windup * pace)),
      recovery: Math.round(recovery * pace),
    }
  },
}
