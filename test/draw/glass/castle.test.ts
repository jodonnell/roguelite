import {
  castleSeed,
  moodOf,
  planOf,
  roomsAround,
} from "@/src/draw/glass/castle"
import { keyOf } from "@/src/draw/glass/painters"
import { drawHeirs, statsOf } from "@/src/sim/heirs"
import { createLegacy } from "@/src/sim/legacy"
import { enterRoom } from "@/src/sim/doors"
import { startRun } from "@/src/sim/run"

vi.mock("@/src/draw/glass/worker?worker&inline", () => ({ default: class {} }))

const createRun = (random: number) => {
  const [heir] = drawHeirs(createLegacy(1))
  return startRun({ random, heir, stats: statsOf(heir, {}), color: 0 })
}

test("a room is painted ahead just as it is when the hero is in it", () => {
  const run = createRun(5)
  const seed = castleSeed(run)
  const ahead = run.rooms.map((_, room) => keyOf(planOf(run, seed, room)))
  run.castle.rooms.forEach(({ exits }, room) => {
    const [side] = Object.keys(exits) as (keyof typeof exits)[]
    enterRoom(run, room, side)
    expect(keyOf(planOf(run, seed, room))).toBe(ahead[room])
  })
})

test("rooms behind a door have another window than this one", () => {
  const run = createRun(8)
  const windowOf = (room: number) => planOf(run, castleSeed(run), room).window
  const [here, ...behind] = roomsAround(run, 1)
  expect(behind.length).toBeGreaterThan(0)
  for (const room of behind) expect(windowOf(room)).not.toBe(windowOf(here))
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

test("a run goes through several moods, and the boss has its own", () => {
  for (const random of [1, 5, 8, 21]) {
    const run = createRun(random)
    const moodAt = (room: number) => moodOf(run, castleSeed(run), room)
    const { start, boss } = run.castle
    const others = run.rooms.flatMap((_, room) =>
      room === boss ? [] : [moodAt(room)],
    )
    expect(new Set(others).size).toBeGreaterThan(1)
    expect(others).toContain(moodAt(start))
    expect(others).not.toContain(moodAt(boss))
  }
})
