import type { Run } from "@/src/sim/state"
import { type Foe, setMood } from "./foe"

/*
 * What becomes of the eiderdowager when she is answered well. She rests in each of
 * these for longer than after an attack that she got through with.
 */

export type Fall =
  /** She flew into the washing, and sees nothing but linen. */
  | "tangled"
  /** One of her own pillows went back into her, or a honk down her throat. */
  | "stuffed"
  /** A blow met her head on. */
  | "batted"
  /** The elastic that was to pull her back was cut. */
  | "unstrung"
  /** Blows in a row have beaten all the down out of her. */
  | "beaten"

const FALLS: readonly string[] = [
  "tangled",
  "stuffed",
  "batted",
  "unstrung",
  "beaten",
]
/** In these she takes a way through the room that was shown before. */
const WAYS = ["swoop", "tuck", "flop", "peck", "leak"]

export const isFallen = ({ mood, attack }: Foe) =>
  mood === "rest" && FALLS.includes(attack)
export const isTangled = (foe: Foe) => isFallen(foe) && foe.attack === "tangled"

export const takesAWay = ({ mood, attack }: Foe) =>
  mood === "strike" && WAYS.includes(attack)

/** Her attack is over at once, and she harms nobody any more. */
export const fallInto = (foe: Foe, run: Run, how: Fall) => {
  foe.attack = how
  setMood(foe, "rest")
  const { x, y, height } = foe
  run.events.push({ type: "floored", how, x, y: y - height / 2 })
}
