import { describe, expect, it } from "vitest"
import type { Side } from "@/src/sim/rooms/template"
import { enterRoom } from "@/src/sim/doors"
import type { Run } from "@/src/sim/state"
import { drawRun, newRun, play, playUntil } from "./play"

const doorAt = (run: Run, side: Side) =>
  run.rooms[run.at].doors.find((door) => door.side === side)

/** Puts the hero in the doorway at this side of the room it is in. */
const goToDoor = (run: Run, side: Side) => {
  const door = doorAt(run, side)?.box
  if (!door) throw new Error("No such door")
  run.hero.x = (door.left + door.right) / 2
  run.hero.y = side === "bottom" ? door.top + run.hero.height : door.bottom
}
/** A run whose hero is in a room with a door at this side, without anybody to fight. */
const runWithDoor = (side: Side): Run => {
  for (let seed = 0; seed < 100; seed += 1) {
    const run = newRun({ seed })
    const at = run.rooms.findIndex(
      ({ doors, siege }) => !siege && doors.some((door) => door.side === side),
    )
    if (at < 0) continue
    if (at !== run.at) enterRoom(run, at, 0)
    run.rooms[at].foes = []
    return run
  }
  throw new Error("No such run")
}

const WAYS_OUT = {
  left: { left: true },
  right: { right: true },
  top: { jump: true },
  bottom: {},
} as const

describe("a run", () => {
  it("begins in the start room, standing", () => {
    const run = newRun()
    play(run, {}, 2)
    expect(run.at).toBe(run.castle.start)
    expect(run.hero.isGrounded).toBe(true)
  })

  it.each(["left", "right", "top", "bottom"] as const)(
    "goes through a door at the %s into the room behind it",
    (side) => {
      const run = runWithDoor(side)
      const from = run.at
      const exit = run.rooms[from].doors.findIndex((door) => door.side === side)
      const { to, by } = run.castle.rooms[from].exits[exit]
      goToDoor(run, side)
      if (side === "top") run.hero.vy = -20
      const events = playUntil(run, ({ at }) => at !== from, WAYS_OUT[side], 60)
      expect(run.at).toBe(to)
      expect(run.enteredBy).toBe(by)
      expect(run.rooms[run.at].isVisited).toBe(true)
      expect(events.at(-1)?.type).toBe("room")
      // It stays there when nothing is held, and doesn't fall back out.
      play(run, {}, 60)
      expect(run.at).toBe(to)
    },
  )

  it("walls up the doors that lead nowhere", () => {
    let tried = 0
    for (let seed = 0; seed < 20; seed += 1) {
      const run = newRun({ seed })
      for (const side of ["left", "right"] as const) {
        if (doorAt(run, side)) continue
        play(run, { [side]: true }, 200)
        expect(run.at).toBe(run.castle.start)
        tried += 1
      }
    }
    expect(tried).toBeGreaterThan(0)
  })

  it("goes the same way again with the same seed and buttons", () => {
    const replay = () => {
      const run = drawRun({ seed: 9 })
      play(run, { right: true }, 100)
      play(run, { right: true, jump: true }, 200)
      return run
    }
    expect(replay()).toEqual(replay())
  })
})
