import type { Run } from "@/src/sim/state"
import type { Foe } from "./foe"

type Place = Readonly<{ x: number; y: number }>

/** Whether an eavesdropper still hangs on its rope, and has its ears open. */
const isListening = ({ kind, attack, isAsleep, heldSteps }: Foe) =>
  kind === "eavesdropper" &&
  attack !== "startled" &&
  !isAsleep &&
  heldSteps === 0

/**
 * Who tells a hushpuppet what it can't hear by itself: each eavesdropper in the room
 * that hangs near enough to whoever is loud.
 */
export const telltales = ({ rooms, at }: Run): readonly Foe[] =>
  rooms[at].foes.filter(isListening)

export const isToldOf = (run: Run, { x, y }: Place, within: number) =>
  telltales(run).some((ears) => Math.hypot(x - ears.x, y - ears.y) < within)
