import { type Foe, type FoeKind, setMood } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"

const STEADY_WEIGHT = 5

/**
 * Throws a foe out of what it is about to do, and all bosses that do it with it:
 * none of them would know that it is over. One that hides itself when it is idle
 * is left open for a while.
 */
export const interrupt = (run: Run, foe: Foe) => {
  const { attack, mood } = foe
  if (mood !== "windup") return
  for (const one of run.rooms[run.at].foes) {
    const { isBoss, guards }: FoeKind = kindOf(one.kind)
    const isWithIt =
      !!isBoss &&
      one.attack === attack &&
      (one.mood === "windup" || one.mood === "strike")
    if (one !== foe && !isWithIt) continue
    setMood(one, isBoss && guards ? "rest" : "idle")
  }
}

/** Dazes a foe for so long. What is heavy is only interrupted. */
export const startle = (run: Run, foe: Foe, steps: number) => {
  interrupt(run, foe)
  if (kindOf(foe.kind).weight >= STEADY_WEIGHT) return
  foe.stunSteps = Math.max(foe.stunSteps, steps)
  setMood(foe, "idle")
}
