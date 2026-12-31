import {
  castleSeed,
  type Piece,
  planOf,
  piecesAround,
} from "@/src/draw/glass/castle"
import { keyOf } from "@/src/draw/glass/painters"
import { drawHeirs, statsOf } from "@/src/sim/heirs"
import { createLegacy } from "@/src/sim/legacy"
import { SCREEN_WIDTH } from "@/src/sim/grid"
import { enterRoom } from "@/src/sim/doors"
import { startRun } from "@/src/sim/run"
import { openWay } from "@/src/sim/secrets/open"

vi.mock("@/src/draw/glass/worker?worker&inline", () => ({ default: class {} }))

const createRun = (random: number) => {
  const [heir] = drawHeirs(createLegacy(1))
  return startRun({ random, heir, stats: statsOf(heir, {}), color: 0 })
}

test("a room is painted ahead just as it is when the hero is in it", () => {
  const run = createRun(5)
  const seed = castleSeed(run)
  const keysOf = (room: number) =>
    run.rooms[room].screens.map((screen) =>
      keyOf(planOf(run, seed, { room, screen })),
    )
  const ahead = run.rooms.map((_, room) => keysOf(room))
  // A room behind a wall has no door before the wall gives way.
  for (const laid of run.secrets.laid) openWay(run, laid)
  run.castle.rooms.forEach(({ exits }, room) => {
    enterRoom(run, room, exits[0].door)
    expect(keysOf(room)).toEqual(ahead[room])
  })
})

test("what is beside a screen, or behind its doors, has another window", () => {
  const run = createRun(8)
  const windowOf = (piece: Piece) => planOf(run, castleSeed(run), piece).window
  const [here, ...behind] = piecesAround(run, 1)
  expect(behind.length).toBeGreaterThan(0)
  for (const piece of behind) expect(windowOf(piece)).not.toBe(windowOf(here))
})

test("a cell that comes and goes doesn't change what is painted", () => {
  const run = createRun(5)
  const [here] = piecesAround(run, 0)
  const keyNow = () => keyOf(planOf(run, castleSeed(run), here))
  const before = keyNow()
  const { grid } = run.rooms[run.at]
  const leaf = "leaf" as (typeof grid)[number][number]
  const row = grid.findIndex((cells) => cells.includes("empty"))
  run.rooms[run.at].grid = grid.map((cells, i) =>
    i === row ? cells.map((cell) => (cell === "empty" ? leaf : cell)) : cells,
  )
  expect(keyNow()).toBe(before)
})

test("the screens of a large room are painted from the nearest to the farthest", () => {
  const run = createRun(8)
  const screens = [0, 1, 2].map((column) => ({ column, row: 0 }))
  run.rooms[run.at] = { ...run.rooms[run.at], screens, doors: [] }
  run.castle.rooms[run.at].exits.length = 0
  Object.assign(run.hero, { x: 1.5 * SCREEN_WIDTH, y: run.hero.height })
  const columnsOf = (far: number) =>
    piecesAround(run, far).map(({ screen }) => screen.column)
  expect(columnsOf(0)).toEqual([1])
  expect(columnsOf(1)).toEqual([1, 0, 2])
  run.hero.x = 0.5 * SCREEN_WIDTH
  expect(columnsOf(2)).toEqual([0, 1, 2])
})
