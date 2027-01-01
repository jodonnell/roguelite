import { expect, it } from "vitest"
import { lessons } from "@/src/draw/lessons/index"
import { type Box, overlaps } from "@/src/sim/body"
import { FIRST_CASTLE } from "@/src/sim/firstCastle"
import { AUNT } from "@/src/sim/furniture/dizzyAunt"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { newRun } from "../sim/play"

/** What a window takes, with its keys under it, from the middle of its sill. */
const WINDOW = { aside: 2.2 * CELL, up: 5.8 * CELL, down: 1.5 * CELL }

const taught = (run: Run) =>
  run.castle.rooms.flatMap(({ template }, at) =>
    lessons
      .filter(({ room }) => room === template)
      .map(({ x, y, size = 1 }) => ({
        room: run.rooms[at],
        window: {
          left: x * CELL - WINDOW.aside * size,
          right: x * CELL + WINDOW.aside * size,
          top: y * CELL - WINDOW.up * size,
          bottom: y * CELL + WINDOW.down * size,
        } satisfies Box,
      })),
  )

it("hangs no portrait over a window that teaches", () => {
  let portraits = 0
  for (let seed = 1; seed <= 60; seed += 1) {
    const run = newRun({ seed, gone: 0 })
    expect(run.castle.rooms).toHaveLength(FIRST_CASTLE.length)
    portraits += run.secrets.laid.filter(
      ({ kind }) => kind === "dizzyAunt",
    ).length
    for (const { room, window } of taught(run)) {
      for (const { kind, x, y } of room.pieces) {
        if (kind !== "dizzyAunt") continue
        const middle = y - AUNT.high
        const portrait = {
          left: x - AUNT.wide,
          right: x + AUNT.wide,
          top: middle - AUNT.tall,
          bottom: middle + AUNT.tall,
        }
        expect(overlaps(portrait, window)).toBe(false)
      }
    }
  }
  expect(portraits).toBeGreaterThan(0)
})

it("has no foe wait before a window that teaches", () => {
  for (const { room, window } of taught(newRun({ gone: 0 }))) {
    for (const { kind, x, y, width, height } of room.foes) {
      const foe = {
        left: x - width / 2,
        right: x + width / 2,
        top: y - height,
        bottom: y,
      }
      expect([kind, overlaps(foe, window)]).toEqual([kind, false])
    }
  }
})
