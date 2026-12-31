import type { Foe } from "@/src/sim/foes/foe"
import { setMood, turnToHero } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { CHAMPION_STUN, isAtTrick, keepsItsMood, TRICK } from "./champion"
import { champions } from "./index"

/** By how many blows in a row a champion lets itself be stopped before it strikes. */
const PATIENCE = 4
/** So much of its waiting is over then. */
const HURRY = 90

/** Whether nothing stops it any more until it has struck. */
const isFirm = ({ reign }: Foe): boolean => !!reign && reign.scorn >= PATIENCE

/** It has had enough, and does at once what only it can do. */
const brace = (foe: Foe, run: Run) => {
  const { kind, x, y, height, reign } = foe
  const champion = champions[kind]
  if (!champion || !reign) return
  if ("acts" in champion.trick) {
    // These know themselves what comes next. It comes sooner.
    if (foe.mood === "idle") foe.moodSteps += HURRY
    return
  }
  if (champion.wants?.(foe, run) === false) return
  run.events.push({ type: "feat", kind, what: "braces", x, y: y - height })
  reign.beat = 0
  foe.attack = TRICK
  turnToHero(foe, run)
  setMood(foe, "windup")
}

/** A blow stops a champion for a moment, but not again and again. */
export const flinch = (foe: Foe, run: Run) => {
  const { reign } = foe
  if (!reign || foe.health <= 0 || isAtTrick(foe) || isFirm(foe)) return
  // Whoever has got it to rest may use that.
  if (foe.dazedSteps === 0 && foe.mood !== "rest") reign.scorn += 1
  if (isFirm(foe)) {
    brace(foe, run)
    return
  }
  foe.stunSteps = Math.max(foe.stunSteps, CHAMPION_STUN)
  if (!keepsItsMood(foe)) setMood(foe, "idle")
}
