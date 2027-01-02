import { createPiece } from "@/src/sim/furniture/piece"
import { type IdeaOf, thoughtIn } from "@/src/sim/ideas"
import type { Run } from "@/src/sim/state"
import type { Foe } from "./foe"

/*
 * What the eiderdowager has thought of for a family that has beaten her again and again:
 * see `ideas.ts`. She has it from when she wakes until she falls. What it needs in the
 * hall is a piece of furniture of the same name.
 */

/**
 * "elastic" is sewn to her. It pulls her back through the hall after each swoop, tail
 * first. Jump again, or cut it while it is tight.
 * "springs": the floor has them. Her pillows stay lying there, and fly up as she drops
 * on it. Clear them away before, or bat them at her as they fly.
 */
export type Idea = IdeaOf<"dryingLoft">

type Attacks = Readonly<{
  fresh: readonly string[]
  attacks: readonly string[]
}>

/** What she does otherwise after so many seams. The rest is as it always was. */
const CHANGES: Readonly<Record<Idea, Readonly<Record<number, Attacks>>>> = {
  elastic: {
    1: {
      fresh: ["peck", "honk", "swoop"],
      attacks: ["peck", "honk", "swoop", "tuck"],
    },
    2: {
      fresh: ["leak", "tuck", "swoop"],
      attacks: ["leak", "tuck", "swoop", "honk"],
    },
  },
  springs: {
    0: {
      fresh: ["pillows", "tuck", "swoop"],
      attacks: ["swoop", "pillows", "tuck"],
    },
    2: {
      fresh: ["leak", "pillows", "tuck"],
      attacks: ["leak", "pillows", "tuck", "honk"],
    },
  },
}

/** Has her think, as she wakes. */
export const think = (foe: Foe, run: Run) => {
  const idea = thoughtIn(run, "dryingLoft")
  if (!idea) return
  const room = run.rooms[run.at]
  foe.idea = idea
  const { x, y } = foe
  // Not by `room.ts`, which needs all foes before it can be loaded.
  const ids = [...room.foes, ...room.props, ...room.pieces].map(({ id }) => id)
  const piece = createPiece(idea, Math.max(...ids) + 1, x, y)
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

/** Empty enough for it, she is thrown up again by the floor. */
const BOUNCES_FROM = 2

/** What an attack leads to, instead of a rest. */
export const goesOnWith = ({ idea, attack, cracks }: Foe): string | null => {
  if (attack === "swoop" && idea === "elastic") return "recoil"
  return attack === "tuck" && cracks >= BOUNCES_FROM ? "flop" : null
}
