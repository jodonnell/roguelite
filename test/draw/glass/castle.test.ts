import { castleSeed, moodOf, planOf } from "@/src/draw/glass/castle"
import { keyOf } from "@/src/draw/glass/painters"
import { drawRingers, statsOf } from "@/src/sim/ringers"
import { createLegacy } from "@/src/sim/legacy"
import { enterRoom } from "@/src/sim/doors"
import { CELL } from "@/src/sim/grid"
import { startRun } from "@/src/sim/run"
import { openWay } from "@/src/sim/secrets/open"
import { createLore } from "@/src/sim/hidden/lore"
import { parts } from "@/src/sim/parts"
import { newRun } from "../../sim/play"
import { castleWith as castleWithWay } from "../../sim/hidden/find"
import { castleWith } from "../../sim/secrets/hide"

vi.mock("@/src/draw/glass/worker?worker&inline", () => ({ default: class {} }))

const createRun = (random: number) => {
  const [ringer] = drawRingers(createLegacy(1))
  return startRun({ random, ringer, stats: statsOf(ringer, {}), color: 0 })
}

test.each([
  ["a plain castle", null],
  ["one with a door that forgot where it leads", "sealedDoor"],
  ["one with a room behind a room", "roomBehind"],
] as const)("a room is painted ahead just as it is later, in %s", (_, kind) => {
  const { run } = kind ? castleWith(kind) : { run: createRun(5) }
  const seed = castleSeed(run)
  const keyAt = (room: number) => keyOf(planOf(run, seed, room))
  const ahead = run.rooms.map((_, room) => keyAt(room))
  // A room behind a wall has no door before the wall gives way.
  for (const laid of run.secrets.laid) openWay(run, laid)
  run.castle.rooms.forEach(({ exits }, room) => {
    enterRoom(run, room, exits[0].door)
    expect(keyAt(room)).toEqual(ahead[room])
  })
})

test("what is behind the doors of a room has another window", () => {
  for (let seed = 1; seed <= 20; seed += 1) {
    const run = createRun(seed)
    const windowOf = (room: number) => planOf(run, castleSeed(run), room).window
    run.castle.rooms.forEach(({ exits }, room) => {
      for (const { to } of exits) expect(windowOf(to)).not.toBe(windowOf(room))
    })
  }
})

test("a cell that comes and goes doesn't change what is painted", () => {
  const run = createRun(5)
  const keyNow = () => keyOf(planOf(run, castleSeed(run), run.at))
  const before = keyNow()
  const { grid } = run.rooms[run.at]
  const leaf = "leaf" as (typeof grid)[number][number]
  const row = grid.findIndex((cells) => cells.includes("empty"))
  run.rooms[run.at].grid = grid.map((cells, i) =>
    i === row ? cells.map((cell) => (cell === "empty" ? leaf : cell)) : cells,
  )
  expect(keyNow()).toBe(before)
})

test("gates that come down aren't painted into the stone", () => {
  const run = createRun(5)
  const paintedNow = () =>
    planOf(run, castleSeed(run), run.at).grid.map((cells) => [...cells])
  const plan = planOf(run, castleSeed(run), run.at)
  const before = paintedNow()
  const room = run.rooms[run.at]
  const [{ box }] = room.doors
  const [column, row] = [box.left / CELL, box.top / CELL]
  const was = room.grid[row][column]
  room.siege = {
    state: "shut",
    gates: [box],
    doors: [box],
    count: 2,
    waves: [],
    hasLord: false,
    homes: [],
    coming: [],
    steps: 0,
    bars: [{ column, row, was }],
  }
  room.grid[row][column] = "solid"
  expect(was).not.toBe("solid")
  expect(paintedNow()).toEqual(before)
  expect(plan.grid).toEqual(before)
})

test("a run goes through several moods, and the boss has its own", () => {
  for (let random = 1; random < 40; random += 1) {
    const run = createRun(random)
    const moodAt = (room: number) => moodOf(run, castleSeed(run), room)
    const { boss } = run.castle
    const others = run.rooms.flatMap((_, room) =>
      room === boss ? [] : [moodAt(room)],
    )
    expect(new Set(others).size).toBeGreaterThan(1)
    expect(others).not.toContain(moodAt(boss))
  }
})

test("a room that nobody knows of has no window of the part that it is in", () => {
  let found = 0
  parts.forEach((_, part) => {
    for (let seed = 1; seed <= 6; seed += 1) {
      const run = newRun({ seed, part, lore: createLore() })
      for (const { to } of run.hidden.ways) {
        expect(planOf(run, castleSeed(run), to).home).toBeUndefined()
        found += 1
      }
    }
  })
  expect(found).toBeGreaterThan(parts.length)
})

test("out of doors it is night, whatever the room before it is like", () => {
  for (let from = 1; from <= 60; from += 12) {
    const { run, way } = castleWithWay("starRoof", { from })
    const plan = planOf(run, castleSeed(run), way.to)
    expect(plan.mood).toBe("night")
  }
})
