import { expect, it } from "vitest"
import { boxOf, overlaps } from "@/src/sim/body"
import { enterRoom } from "@/src/sim/doors"
import { CELL } from "@/src/sim/grid"
import type { Side } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"
import { newRun, play, playUntil } from "../play"

const SIDES: readonly Side[] = ["left", "right", "top", "bottom"]

/** In a room that is to shut its gates, one of which is at this side. */
const besieged = (side: Side): Run => {
  for (let seed = 0; seed < 200; seed += 1) {
    const run = newRun({ seed })
    const at = run.rooms.findIndex(
      ({ siege, doors }) =>
        siege?.gates.length && doors.some((door) => door.side === side),
    )
    if (at < 0) continue
    enterRoom(run, at, run.castle.rooms[at].exits[0].door)
    const [home] = run.rooms[at].siege!.homes
    Object.assign(run.hero, { x: home.homeX, y: home.homeY, safeSteps: 1e6 })
    playUntil(run, () => run.rooms[at].siege?.state === "shut")
    return run
  }
  throw new Error(`No gates at the ${side}`)
}

it.each(SIDES)("nobody is left in a shut gate at the %s", (side) => {
  const run = besieged(side)
  const { doors, foes, siege } = run.rooms[run.at]
  const { box } = doors.find((door) => door.side === side)!
  const spot = {
    x: (box.left + box.right) / 2,
    y: side === "top" ? box.bottom + CELL : box.bottom,
  }
  const [foe] = foes
  for (const body of [run.hero, foe])
    Object.assign(body, spot, { vx: 0, vy: 0 })
  play(run, {}, 1)
  expect(siege?.state).toBe("shut")
  for (const body of [run.hero, foe])
    for (const gate of siege?.gates ?? [])
      expect(overlaps(boxOf(body), gate)).toBe(false)
})
