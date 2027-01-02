import { expect, it } from "vitest"
import { lessons } from "@/src/draw/lessons/index"
import { type Box, overlaps } from "@/src/sim/body"
import { FIRST_CASTLE } from "@/src/sim/firstCastle"
import { AUNT } from "@/src/sim/furniture/dizzyAunt"
import { LAMP } from "@/src/sim/furniture/shadowJar"
import { CELL } from "@/src/sim/grid"
import type { RoomName } from "@/src/sim/rooms"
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
    expect(run.castle.rooms).toHaveLength(FIRST_CASTLE.length + 1)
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

it("hangs no lamp over a window that teaches", () => {
  let lamps = 0
  for (let seed = 1; seed <= 60; seed += 1) {
    const run = newRun({ seed, gone: 0 })
    lamps += run.secrets.laid.filter(({ kind }) => kind === "shadowJar").length
    for (const { room, window } of taught(run)) {
      for (const { kind, x, y, vx } of room.pieces) {
        if (kind !== "shadowJar") continue
        const at = { x: x + Math.sign(vx) * LAMP.aside, y: y - LAMP.high }
        const lamp = {
          left: at.x - CELL / 2,
          right: at.x + CELL / 2,
          top: at.y - CELL,
          bottom: at.y + CELL,
        }
        expect([seed, overlaps(lamp, window)]).toEqual([seed, false])
      }
    }
  }
  expect(lamps).toBeGreaterThan(0)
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

it("teaches each basic move where everybody comes by", () => {
  // Its one door leads back to the band room.
  const onTheWay: readonly RoomName[] = FIRST_CASTLE.map(
    ({ template }) => template,
  ).filter((room) => room !== "spareRoom")
  const taughtThere = lessons
    .filter(({ room }) => room === "frontHall" || onTheWay.includes(room))
    .flatMap(({ keys }) => keys)
  for (const move of [
    "left",
    "jump",
    "attack",
    "up",
    "down",
    "dash",
    "spell",
  ]) {
    expect(taughtThere).toContain(move)
  }
})

it("shows by a window what the first cake does, right over it", () => {
  const run = newRun({ gone: 0 })
  const rooms = taught(run).filter(({ room, window }) =>
    room.loot.some(({ x }) => x > window.left && x < window.right),
  )
  expect(rooms).toHaveLength(1)
})
