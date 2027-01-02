import { type IdeaOf, thoughtIn } from "@/src/sim/ideas"
import type { Run } from "@/src/sim/state"
import type { Foe } from "./foe"
import { setHeft, heftOf } from "./hundredwightHeft"
import { hangPlumb, isPlumbUp, plumbIn } from "./hundredwightPlumb"
import { hoopIn, noteRing } from "./hundredwightRing"

/*
 * What the Hundredwight does with what he has thought of, once the family has beaten him
 * twice: see `ideas.ts`. It is his ring, that he bowls, or Plumb, who hangs under the
 * roof. All that he knew before he still does.
 */

/** What he does in a row, before he is out of breath. */
export type Rows = readonly (readonly string[])[]
/** What comes in place of his usual attacks, by how often he has cracked. */
type Plan = Readonly<{
  /** What is new. */
  attack: string
  rows: readonly [Rows, Rows, Rows]
}>

export type Idea = IdeaOf<"weighHouse">

export const ideas = {
  bowls: {
    attack: "bowl",
    rows: [
      [
        ["bowl", "heave", "ounces"],
        ["whirl", "bowl", "heave"],
      ],
      [
        ["bowl", "leap", "ounces"],
        ["leap", "bowl", "leap"],
      ],
      [
        ["hang", "bowl", "leap"],
        ["bowl", "hang", "ounces"],
      ],
    ],
  },
  plumb: {
    attack: "plumb",
    rows: [
      [
        ["plumb", "heave", "ounces"],
        ["whirl", "plumb", "heave"],
      ],
      [
        ["plumb", "leap", "ounces"],
        ["leap", "plumb", "leap"],
      ],
      // Plumb hangs where the hook was.
      [
        ["leap", "plumb", "whirl"],
        ["plumb", "leap", "ounces"],
      ],
    ],
  },
} as const satisfies Record<Idea, Plan>

/** He sees who has come in, and may have thought of something. */
export const remember = (foe: Foe, run: Run) => {
  const idea = thoughtIn(run, "weighHouse")
  if (idea) setHeft(foe, { idea })
}

/** What his idea needs in every step. */
export const keepIdea = (foe: Foe, run: Run) => {
  const { idea } = heftOf(foe)
  if (idea === "plumb" && !plumbIn(run)) hangPlumb(foe, run)
  if (idea === "bowls") noteRing(foe, run)
}

/** What he does now, row by row, if that isn't as always. */
export const rowsOf = (foe: Foe): Rows | undefined => {
  const { idea } = heftOf(foe)
  return idea && ideas[idea].rows[foe.cracks]
}

/** Whether he can't do this now, as what he needs for it isn't there. */
export const isLacking = (attack: string, run: Run) => {
  if (attack === "plumb") return !isPlumbUp(run)
  if (attack === "hang") return !!plumbIn(run)
  return (attack === "bowl" || attack === "whirl") && !!hoopIn(run)
}
