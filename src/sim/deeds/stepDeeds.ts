import type { Legacy } from "@/src/sim/legacy"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { Run } from "@/src/sim/state"
import { countFeats, createFeats, type Feats } from "./feats"
import { type DeedName, deedNames, deedOf } from "./index"

/** The deeds in a run: those done before it, those done in it, and what counts. */
export type RunDeeds = {
  known: readonly DeedName[]
  /** Those that make this heir stronger. */
  boons: readonly DeedName[]
  done: DeedName[]
  feats: Feats
  /** What the hero had at the end of the last step. */
  health: number
}

const LOOKS_EVERY = STEPS_PER_SECOND / 2

export const createDeeds = (
  known: readonly DeedName[],
  boons: readonly DeedName[],
  at: number,
  health: number,
): RunDeeds => ({ known, boons, done: [], feats: createFeats(at), health })

/** Counts what has just happened, and sees whether that was a deed. */
export const stepDeeds = (run: Run) => {
  const { deeds, hero } = run
  // Of what comes after the end, only the end itself counts.
  if (run.endingSteps > 1) return
  countFeats(run, deeds.feats, deeds.health)
  deeds.health = hero.health
  // Hardly anything is done in a step in which nothing happens.
  const isQuiet = run.events.length === 0 && !run.ending
  if (isQuiet && run.step % LOOKS_EVERY !== 0) return
  for (const name of deedNames) {
    if (deeds.known.includes(name) || deeds.done.includes(name)) continue
    if (!deedOf(name).inRun?.(run, deeds.feats)) continue
    deeds.done.push(name)
    const { x, y, height } = hero
    run.events.push({ type: "deed", deed: name, x, y: y - height })
  }
}

/** Writes deeds into the chronicle of a family, and hands out their gold. */
const write = (legacy: Legacy, done: readonly DeedName[]): DeedName[] => {
  const fresh = done.filter((name) => !legacy.deeds.includes(name))
  for (const name of fresh) {
    const { reward } = deedOf(name)
    legacy.deeds.push(name)
    if (reward.type === "gold") legacy.gold += reward.gold
  }
  return fresh
}

/** Whatever is new after a run or after a purchase. */
export const chronicle = (
  legacy: Legacy,
  inRun: readonly DeedName[] = [],
): DeedName[] => {
  const inFamily = deedNames.filter((name) => deedOf(name).inFamily?.(legacy))
  return write(legacy, [...inRun, ...inFamily])
}
