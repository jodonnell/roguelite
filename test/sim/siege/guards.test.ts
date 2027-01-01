import { describe, expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import { CELL, cellAt } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { isWon } from "@/src/sim/room"
import type { Run } from "@/src/sim/state"
import { newRun, play, playUntil } from "../play"

/** Castles as a young family meets them, in the first part. */
const RUNS = [0, 1, 2, 5].flatMap((gone) =>
  Array.from({ length: 15 }, (_, seed) => newRun({ gone, seed })),
)
const guardsIn = ({ rooms }: Run) =>
  rooms.flatMap(({ siege }, room) => (siege?.isGuard ? [room] : []))

/** Whether one can get from the start to the lord without this room. */
const canGoAround = ({ castle }: Run, room: number) => {
  const seen = new Set([castle.start])
  for (const at of seen) {
    for (const { to } of castle.rooms[at].exits) if (to !== room) seen.add(to)
  }
  return seen.has(castle.boss)
}

const comeIn = (run: Run, room: number) => {
  const { exits } = run.castle.rooms[room]
  const exit = exits.find(({ to }) => to !== run.castle.boss) ?? exits[0]
  enterRoom(run, room, exit.door)
  run.hero.safeSteps = 1e6
  const { siege } = run.rooms[room]
  const home = siege?.homes.find(({ isGrounded, vy }) => !isGrounded && !vy)
  Object.assign(run.hero, { x: home?.x, y: home?.y, vx: 0, vy: 0 })
  return run.rooms[room]
}
const fellAll = (run: Run) => {
  while (run.rooms[run.at].foes.length > 0) {
    for (const foe of run.rooms[run.at].foes) {
      Object.assign(foe, { safeSteps: 0, isWarded: false, mood: "rest" })
      hurtFoe(run, foe, 1000, foe.facing)
    }
    play(run, {}, 1)
  }
}

describe("the way to the first lord", () => {
  it("is guarded in nearly every castle, from the first one on", () => {
    const guarded = RUNS.filter((run) => guardsIn(run).length > 0)
    expect(guarded.length).toBeGreaterThan(RUNS.length * 0.9)
    expect(guardsIn(RUNS[0])).not.toEqual([])
  })

  it("has its guards where nobody gets around them", () => {
    for (const run of RUNS) {
      for (const room of guardsIn(run)) {
        expect(canGoAround(run, room)).toBe(false)
        expect(run.castle.rooms[room].away).toBeGreaterThan(1)
      }
    }
  })

  it("shuts behind the hero until they have fallen, and pays nothing more", () => {
    for (const run of RUNS.filter((_, i) => i % 6 === 0)) {
      const [at] = guardsIn(run)
      if (at === undefined) continue
      const room = comeIn(run, at)
      playUntil(run, () => room.siege?.state === "shut")
      playUntil(run, () => {
        fellAll(run)
        return room.siege?.state === "won"
      })
      expect(isWon(room)).toBe(true)
      expect(room.props.some(({ kind }) => kind === "hoard")).toBe(false)
      const lords = run.lordDoors.find((door) => door.room === at)
      for (const { left, bottom } of room.siege?.gates ?? []) {
        if (lords?.box.left === left && lords.box.bottom === bottom) continue
        expect(cellAt(room.grid, left / CELL, bottom / CELL - 1)).toBe("empty")
      }
    }
  })
})
