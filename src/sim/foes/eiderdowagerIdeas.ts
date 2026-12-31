import { hasIdea } from "@/src/sim/again"
import { createPiece } from "@/src/sim/furniture/piece"
import { pick } from "@/src/sim/random"
import type { Run } from "@/src/sim/state"
import type { Foe } from "./foe"

/*
 * What the eiderdowager has thought of for a family that has beaten her again and again.
 * She has one of these at most, from when she wakes until she falls. What it needs in
 * the hall is a piece of furniture of the same name.
 */

export const IDEAS = [
  /**
   * Elastic is sewn to her. It pulls her back through the hall after each swoop, tail
   * first. Jump again, or cut it while it is tight.
   */
  "elastic",
  /**
   * The floor has springs. Her pillows stay lying there, and fly up as she drops on it.
   * Clear them away before, or bat them at her as they fly.
   */
  "springs",
] as const
export type Idea = (typeof IDEAS)[number]

type Attacks = Readonly<{
  fresh: readonly string[]
  attacks: readonly string[]
}>

/** What she does otherwise after so many seams. The rest is as it always was. */
const CHANGES: Readonly<Record<Idea, Readonly<Record<number, Attacks>>>> = {
  elastic: {
    1: {
      fresh: ["hem", "honk", "swoop"],
      attacks: ["hem", "honk", "swoop", "tuck", "pillows"],
    },
    2: {
      fresh: ["leak", "moult", "swoop"],
      attacks: ["leak", "moult", "honk", "swoop", "tuck"],
    },
  },
  springs: {
    0: {
      fresh: ["pillows", "tuck", "swoop", "quills"],
      attacks: ["swoop", "pillows", "quills", "tuck"],
    },
    2: {
      fresh: ["leak", "moult"],
      attacks: ["leak", "moult", "honk", "pillows", "tuck"],
    },
  },
}

/** Has her think, as she wakes. */
export const think = (foe: Foe, run: Run) => {
  if (!hasIdea(run)) return
  const room = run.rooms[run.at]
  foe.idea = pick(run, IDEAS)
  const { x, y } = foe
  // Not by `room.ts`, which needs all foes before it can be loaded.
  const ids = [...room.foes, ...room.props, ...room.pieces].map(({ id }) => id)
  const piece = createPiece(foe.idea, Math.max(...ids) + 1, x, y)
  // As a new list, since the pictures of a room are made when that changes.
  room.pieces = [...room.pieces, piece]
}

export const attacksOf = ({ idea, cracks }: Foe, usual: Attacks): Attacks =>
  (idea && CHANGES[idea][cracks]) ?? usual

/** What has to come next, whatever else she would do. */
export const nextOf = ({ idea, solo }: Foe, { shots }: Run): string | null => {
  const isMade = idea === "springs" && shots.some(({ isDown }) => isDown)
  // Once the bed is made, she can't wait to drop on it.
  return isMade && solo !== "tuck" ? "tuck" : null
}

/** What an attack leads to, instead of a rest. */
export const goesOnWith = ({ idea, attack }: Foe): string | null =>
  idea === "elastic" && attack === "swoop" ? "recoil" : null
