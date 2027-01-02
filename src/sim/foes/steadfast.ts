import { CELL } from "@/src/sim/grid"
import { kindOf } from "./kinds"
import type { Foe } from "./foe"

/*
 * No blow stops a large foe that attacks: it is shoved, and goes on with it. So each gets to
 * show what it can do, and one had better get away from who winds up. Small ones reel, and
 * begin anew. What only one hero can do still stops both, and so does what gets through any
 * guard. Two that do something together are stopped as ever, by a blow at one of them.
 */

/** How long a small foe reels from a blow. */
export const STUN_STEPS = 16
/** And a large one that isn't attacking. It is thrown as far, and is itself again on the way. */
const LARGE_STUN_STEPS = 4

/** What is larger than this, its width and its height together, is a large one. */
const SMALL = 3 * CELL
export const isLarge = (kind: Foe["kind"]): boolean =>
  kindOf(kind).width + kindOf(kind).height > SMALL

/** Whether it attacks, and no blow breaks that off. */
export const isBentOnIt = ({ kind, mood, bond }: Foe): boolean =>
  (mood === "windup" || mood === "strike") && !bond && isLarge(kind)

/** For how long a blow keeps it from doing anything, unless it is bent on it. */
export const stunFor = ({ kind }: Foe): number =>
  isLarge(kind) ? LARGE_STUN_STEPS : STUN_STEPS
