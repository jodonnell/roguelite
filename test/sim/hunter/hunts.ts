import { enterRoom } from "@/src/sim/doors"
import type { Hunter } from "@/src/sim/hunter/hunter"
import { doorsFrom, isBeforeLord, isOpenTo } from "@/src/sim/hunter/roads"
import type { Run } from "@/src/sim/state"
import { newRun } from "../play"

/** The hunter of a run, which has to have one. */
export const huntOf = (run: Run): Hunter => {
  if (!run.hunter) throw new Error("Nobody hunts here")
  return run.hunter
}

/** A castle without anybody in it but the hero and the hunter. */
export const emptyCastle = (options?: Parameters<typeof newRun>[0]): Run => {
  const run = newRun({ ...options, isHunted: true })
  for (const room of run.rooms) {
    room.foes = []
    room.siege = null
    room.traps = []
  }
  run.hero.safeSteps = 1e9
  return run
}

/** The rooms that it can be in, but for those before the lords. */
const roomsOf = (run: Run): number[] =>
  run.rooms.flatMap((_, room) =>
    isOpenTo(run, room) && !isBeforeLord(run, room) ? [room] : [],
  )

/** Puts the hero into a room by a door, and the hunter in one that is so far away. */
export const apart = (run: Run, far: number): boolean => {
  for (const room of roomsOf(run)) {
    for (const [other, doors] of doorsFrom(run, room)) {
      if (doors !== far || !isOpenTo(run, other)) continue
      const [{ door }] = run.castle.rooms[room].exits
      enterRoom(run, room, door)
      Object.assign(huntOf(run), { room: other, to: null })
      const [{ box }] = run.rooms[other].doors
      Object.assign(huntOf(run).foe, {
        x: (box.left + box.right) / 2,
        y: (box.top + box.bottom) / 2 + 27,
      })
      return true
    }
  }
  return false
}

/** The hunter has made up its mind, and is a room away. */
export const chased = (options?: Parameters<typeof newRun>[0]): Run => {
  const run = emptyCastle(options)
  if (!apart(run, 1)) throw new Error("There are no two rooms side by side")
  Object.assign(huntOf(run), {
    mood: "hunts",
    hunts: 1,
    steps: 0,
    lost: 0,
    hasSeen: true,
  })
  return run
}
