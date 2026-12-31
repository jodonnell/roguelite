import type { Piece } from "@/src/sim/furniture/piece"
import type { Site } from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import type { LowName } from "./names"

/*
 * They keep no pane and no line of the recipe: each has a gift of its own. All that is
 * known of one is in its pieces, so nothing else has to remember it.
 */

export type LowSecret = Readonly<{
  /** By what one notices it, and what is to be done, in plain words. */
  sign: string
  answer: string
  /** Puts it into one of these rooms, or more of them. Tells if there was a place. */
  lay: (site: Site) => boolean
}>

/** It is found out. What it gives is up to the piece. */
export const tellFound = (
  run: Run,
  what: LowName,
  { x, y }: Pick<Piece, "x" | "y">,
) => run.events.push({ type: "lowSecret", what, x, y })
