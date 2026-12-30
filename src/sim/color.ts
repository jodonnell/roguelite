import type { Room, Run } from "./state"

/** Brings color back to a room, by how many of its foes have fallen. */
export const colorRoom = (room: Room) => {
  const { lostFoes, fallen, startColor } = room
  const part = lostFoes === 0 ? 1 : fallen.length / lostFoes
  const color = part >= 1 ? 1 : startColor + (1 - startColor) * part
  // It is never lost again in the same run.
  room.color = Math.max(room.color, color)
}

export const colorCastle = ({ rooms }: Run) => {
  for (const room of rooms) room.color = 1
}
