import { expect, it } from "vitest"
import { enterRoom } from "@/src/sim/doors"
import { createRoom } from "@/src/sim/room"
import { CELL } from "@/src/sim/grid"
import { rooms } from "@/src/sim/rooms"
import { readPicture } from "@/src/sim/rooms/template"
import { isInWall } from "@/test/tester/watch"
import { newRun, play } from "../play"

it.each([5.6, 26.4])(
  "the rising sand lifts nobody into the stone over its ends, at %f",
  (column) => {
    const run = newRun()
    const [{ to, by }] = run.castle.rooms[run.at].exits
    enterRoom(run, to, by)
    const plan = readPicture(rooms.eggTimer)
    run.rooms[run.at] = createRoom(plan, [], 0, rooms.eggTimer.furniture)
    const room = run.rooms[run.at]
    room.foes = []
    const [sand] = room.pieces
    const { hero } = run
    Object.assign(hero, { x: column * CELL, y: 15 * CELL, vx: 0, vy: 0 })
    play(run, {}, 30)
    sand.state = "runs"
    sand.steps = 0
    const before = hero.y
    for (let i = 0; i < 500; i += 1) {
      play(run, {}, 1)
      expect(isInWall(hero, room.grid)).toBe(false)
    }
    expect(hero.y).toBeLessThan(before - CELL)
  },
)
