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

type Turns = Readonly<{ fresh: readonly string[]; attacks: readonly string[] }>
/** What comes in place of his usual attacks, by how often he has cracked. */
type Plan = Readonly<{
  /** What is new. */
  attack: string
  /** What he says as he shows it. */
  says: string
  turns: readonly [Turns, Turns, Turns]
}>

export type Idea = IdeaOf<"weighHouse">

export const ideas = {
  bowls: {
    attack: "bowl",
    says: "I have taken up bowling.",
    turns: [
      {
        fresh: ["bowl", "heave", "whirl", "ounces"],
        attacks: ["bowl", "heave", "ounces"],
      },
      {
        fresh: ["leap", "bowl", "leap", "heave"],
        attacks: ["leap", "bowl", "heave", "leap"],
      },
      {
        fresh: ["leap", "bowl", "hang", "leap"],
        attacks: ["leap", "bowl", "leap", "hang"],
      },
    ],
  },
  plumb: {
    attack: "plumb",
    says: "This is Plumb. Even I look up to Plumb.",
    turns: [
      {
        fresh: ["plumb", "heave", "ounces", "whirl"],
        attacks: ["plumb", "heave", "ounces"],
      },
      {
        fresh: ["leap", "plumb", "ounces", "leap"],
        attacks: ["leap", "plumb", "heave", "leap"],
      },
      // Plumb hangs where the hook was.
      {
        fresh: ["leap", "plumb", "leap", "plumb"],
        attacks: ["leap", "plumb", "leap"],
      },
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

/** What he does now by turns, if that isn't as always. */
export const turnsOf = (foe: Foe): Turns | undefined => {
  const { idea } = heftOf(foe)
  return idea && ideas[idea].turns[foe.cracks]
}

/** Whether he can't do this now, as what he needs for it isn't back yet. */
export const isLacking = (attack: string, run: Run) =>
  attack === "plumb"
    ? !isPlumbUp(run)
    : (attack === "bowl" || attack === "whirl") && !!hoopIn(run)
