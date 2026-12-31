import type { Run } from "./state"

/*
 * When the first of the family falls, the castle sends somebody to tidy up. Whoever
 * fell is well, or how else would it tell of it at home?
 */

/** In which step of the ending each part of it begins, and when all is over. */
export const SWEEP = {
  comes: 54,
  pats: 132,
  scoops: 184,
  flings: 232,
  leaves: 290,
  ends: 344,
} as const
export type Sweep = Exclude<keyof typeof SWEEP, "ends">

const PARTS: readonly Sweep[] = ["comes", "pats", "scoops", "flings", "leaves"]

export const isSwept = ({ gone, ending }: Pick<Run, "gone" | "ending">) =>
  gone === 0 && ending === "fallen"

/** Tells of each part of it as it begins. */
export const stepSweep = (run: Run) => {
  if (!isSwept(run)) return
  const what = PARTS.find((part) => SWEEP[part] === run.endingSteps)
  if (what)
    run.events.push({ type: "sweep", what, x: run.hero.x, y: run.hero.y })
}
