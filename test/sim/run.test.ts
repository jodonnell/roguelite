import { describe, expect, it } from "vitest"
import { OPPOSITE } from "@/src/sim/castle"
import { rooms } from "@/src/sim/rooms"
import { readPicture, type Side } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import { newRun, play, playUntil } from "./play"

/** Puts the hero in the doorway at this side of the room it is in. */
const goToDoor = (run: Run, side: Side) => {
  const door = readPicture(rooms[run.castle.rooms[run.at].template].picture)
    .doors[side]
  if (!door) throw new Error("No such door")
  run.hero.x = (door.left + door.right) / 2
  run.hero.y = side === "bottom" ? door.top + run.hero.height : door.bottom
}
/** A run whose start room has a door at this side. */
const runWithDoor = (side: Side): Run => {
  for (let seed = 0; seed < 100; seed += 1) {
    const run = newRun({ seed })
    if (run.castle.rooms[run.at].exits[side] !== undefined) return run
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
      goToDoor(run, side)
      if (side === "top") run.hero.vy = -20
      const events = playUntil(run, ({ at }) => at !== from, WAYS_OUT[side], 60)
      expect(run.at).toBe(run.castle.rooms[from].exits[side])
      expect(run.enteredBy).toBe(OPPOSITE[side])
      expect(run.rooms[run.at].isVisited).toBe(true)
      expect(events.at(-1)?.type).toBe("room")
      // It stays there when nothing is held, and doesn't fall back out.
      play(run, {}, 60)
      expect(run.at).toBe(run.castle.rooms[from].exits[side])
    },
  )

  it("walls up the doors that lead nowhere", () => {
    let tried = 0
    for (let seed = 0; seed < 20; seed += 1) {
      const run = newRun({ seed })
      for (const side of ["left", "right"] as const) {
        if (run.castle.rooms[run.at].exits[side] !== undefined) continue
        play(run, { [side]: true }, 200)
        expect(run.at).toBe(run.castle.start)
        tried += 1
      }
    }
    expect(tried).toBeGreaterThan(0)
  })

  it("goes the same way again with the same seed and buttons", () => {
    const replay = () => {
      const run = newRun({ seed: 9 })
      play(run, { right: true }, 100)
      play(run, { right: true, jump: true }, 200)
      return run
    }
    expect(replay()).toEqual(replay())
  })
})
