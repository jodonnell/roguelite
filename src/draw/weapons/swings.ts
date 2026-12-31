import type { Change } from "../heroes/moves"
import type { Ease } from "../pose"

/** Nearly there at once. */
export const snap: Ease = (part) => 1 - (1 - part) ** 4.4

/** Two hands on a long shaft, this far apart around where it is held. */
export const holdShaft = (
  x: number,
  y: number,
  turn: number,
  near: number,
  far: number,
): Change => ({
  weaponX: x,
  weaponY: y,
  weaponTurn: turn,
  nearHandX: x + Math.cos(turn) * near,
  nearHandY: y + Math.sin(turn) * near,
  farHandX: x + Math.cos(turn) * far,
  farHandY: y + Math.sin(turn) * far,
})
