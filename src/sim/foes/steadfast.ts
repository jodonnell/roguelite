import { CELL } from "@/src/sim/grid"
import { kindOf } from "./kinds"
import type { Foe } from "./foe"

/*
 * No blow stops a large foe that attacks: it is shoved, and goes on with it. So each gets to
 * show what it can do, and one had better get away from who winds up. Small ones reel, and
 * begin anew. What only one hero can do still stops both, and so does what gets through any
 * guard. Two that do something together are stopped as ever, by a blow at one of them.
 */

/** How long a foe reels from a blow that stops it, or that finds it at ease. */
export const STUN_STEPS = 16

/** What is larger than this, its width and its height together, is a large one. */
const SMALL = 3 * CELL
export const isLarge = (kind: Foe["kind"]): boolean =>
  kindOf(kind).width + kindOf(kind).height > SMALL

/** Whether it attacks, and no blow breaks that off. */
export const isBentOnIt = ({ kind, mood, bond }: Foe): boolean =>
  (mood === "windup" || mood === "strike") && !bond && isLarge(kind)
