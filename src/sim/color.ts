import type { Room, Run } from "./state"
import { BELLS } from "./traps/trap"

/**
 * Brings color back to a room, by how many of its foes have fallen. One without foes
 * has it at once, or by how much of its riddle is solved.
 */
export const colorRoom = (room: Room) => {
  const { lostFoes, fallen, startColor, traps } = room
  const hasRiddle = traps.some(({ kind }) => kind === "choir")
  // Who outruns the ink has it all at once.
  const isChase = traps.some(({ kind }) => kind === "blot")
  const most = lostFoes || (hasRiddle ? BELLS : isChase ? 1 : 0)
  const part = most === 0 ? 1 : fallen.length / most
  const color = part >= 1 ? 1 : startColor + (1 - startColor) * part
  // It is never lost again in the same run.
  room.color = Math.max(room.color, color)
}

export const colorCastle = ({ rooms }: Run) => {
  for (const room of rooms) room.color = 1
}
