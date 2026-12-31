import type { Run } from "@/src/sim/state"

/** Where there are fewer, each of them is needed. */
const LEAST = 3

/**
 * Whoever was let go has told a cousin not to come: there is one foe less in the nearest
 * room that nobody has seen yet. Tells which room that is.
 */
export const oneLessAhead = (run: Run): number | null => {
  const { rooms, castle, secrets } = run
  const [next] = rooms
    .map((_, room) => room)
    .filter(
      (room) =>
        !rooms[room].isVisited &&
        !rooms[room].siege &&
        room !== castle.boss &&
        room !== castle.lodger &&
        rooms[room].foes.length >= LEAST,
    )
    .sort((a, b) => castle.rooms[a].away - castle.rooms[b].away)
  if (next === undefined) return null
  const room = rooms[next]
  // A bell may wait for one of them, and a champion wouldn't listen.
  const wanted = secrets.laid.find((one) => one.room === next)?.foe
  const cousin = room.foes.findLast(
    ({ reign, bond, kind }) => !reign && !bond && kind !== wanted,
  )
  if (!cousin) return null
  room.foes = room.foes.filter((foe) => foe !== cousin)
  room.lostFoes -= 1
  return next
}
