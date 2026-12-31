import type { Cue } from "./cues"
import { isTell } from "./fights"

/**
 * Whether this has to be heard over everything else: the hero is hurt, or is about to
 * be. All that isn't makes way for it.
 */
export const comesFirst = (cue: Cue): boolean => {
  switch (cue.type) {
    case "heroHurt":
    case "heroFell":
    case "foeWindup":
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
