import type { Cue } from "./cues"
import { isTell } from "./fights"

/** What makes way for what: all others for warnings, and all for a hurt hero. */
export type Rank = "hurt" | "warning" | "other"

const isWarning = (cue: Cue): boolean => {
  switch (cue.type) {
    case "foeWindup":
    case "stubborn":
      return true
    case "trap":
      return cue.act === "windup"
    case "furniture":
      return isTell(cue.piece, cue.what)
    case "candle":
      return cue.what === "warns" || cue.what === "opens"
    default:
      return false
  }
}

export const rankOf = (cue: Cue): Rank => {
  if (cue.type === "heroHurt" || cue.type === "heroFell") return "hurt"
  return isWarning(cue) ? "warning" : "other"
}
