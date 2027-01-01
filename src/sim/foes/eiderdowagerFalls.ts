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
  /** The thread that she was sewing with was cut. */
  | "snapped"
  /** A blow met her head on. */
  | "batted"
  /** The elastic that was to pull her back was cut. */
  | "unstrung"

const FALLS: readonly string[] = [
  "tangled",
  "stuffed",
  "snapped",
  "batted",
  "unstrung",
]
/** In these she takes a way through the room that was shown before. */
const WAYS = ["swoop", "tuck", "hem", "leak"]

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

/** Cuts the thread that she is sewing with, and all that was on it comes off. */
export const cutThread = (run: Run) => {
  for (const foe of run.rooms[run.at].foes) {
    const isSewing = foe.kind === "eiderdowager" && foe.attack === "hem"
    if (!isSewing || foe.mood === "windup") continue
    run.shots = run.shots.filter(({ look }) => look !== "button")
    fallInto(foe, run, "snapped")
  }
}
