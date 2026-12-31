import { draw } from "@/src/sim/random"
import type { Run } from "@/src/sim/state"
import type { Foe } from "./foe"
import { setHeft, heftOf } from "./hundredwightHeft"
import { hangPlumb, isPlumbUp, plumbIn } from "./hundredwightPlumb"
import { hoopIn, noteRing } from "./hundredwightRing"

/*
 * The Hundredwight remembers the family. Once it has beaten him twice he has thought
 * about it, and about every second time he comes with one new idea: his ring, that he
 * bowls, or Plumb, who hangs under the roof. All that he knew before he still does.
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
} as const satisfies Record<string, Plan>
export type Idea = keyof typeof ideas
const names = Object.keys(ideas) as Idea[]

/** So often he has to be beaten before he thinks about it. */
export const AGAIN_AFTER = 2
/** One in so many times he has an idea then. */
const IDEA_ODDS = 2
/** What he has on him then, beside what he always leaves. */
const PURSE = 60

/** The one that he has when he was beaten so often. It is the same until he is again. */
export const ideaFor = (beaten: number): Idea => names[beaten % names.length]

/** He sees who has come in, and may have thought of something. */
export const remember = (foe: Foe, run: Run) => {
  const beaten = run.left?.beaten?.weighHouse ?? 0
  // Nothing is drawn before that, so the first two fights are as they were.
  if (beaten < AGAIN_AFTER || draw(run, IDEA_ODDS) > 0) return
  setHeft(foe, { idea: ideaFor(beaten) })
  foe.purse += PURSE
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
