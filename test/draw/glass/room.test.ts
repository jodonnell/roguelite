import { createCells } from "@/src/draw/glass/cells"
import { planFootings } from "@/src/draw/glass/footing"
import { LAYER_NAMES, LAYERS, tilesOf } from "@/src/draw/glass/layers"
import {
  AIR_COLUMNS,
  paintFrame,
  paintTile,
  type RoomFrame,
} from "@/src/draw/glass/paint"
import { cutRoom, type RoomPlan } from "@/src/draw/glass/room"
import { MOST_PANES } from "@/src/draw/glass/sheet"
import { type WindowName, windows } from "@/src/draw/glass/windows"
import { type MoodName, moods } from "@/src/draw/moods"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import { CELL, type Cell } from "@/src/sim/grid"
import { type RoomName, rooms } from "@/src/sim/rooms"
import { gridWith, type Picture, readPicture } from "@/src/sim/rooms/template"

const names = Object.keys(windows) as WindowName[]
const moodNames = Object.keys(moods) as MoodName[]
/** It has a bit of everything, and nothing of its own. */
const PLAIN_ROOM = `
####TTTT########################
#..............................#
#..............................#
#..............................#
#..------......................#
#..............................#
#..................d...........#
#.......------.................#
#..............................#
#..................s...........#
#.............--------.........#
#..............................#
#..............................#
L.......---...........---......R
L..............................R
L....oc........l..........o....R
########^^^^^######^^^^^########
################################
`
const planFor = (room: Picture, i = 0, name?: RoomName): RoomPlan => ({
  name,
  grid: gridWith(readPicture(room), readPicture(room).doors),
  looks: readPicture(room),
  leaves: [],
  ways: [],
  seed: i * 37 + 5,
  window: names[i % names.length],
  mood: moodNames[i % moodNames.length],
})
const all = Object.entries(rooms).map(
  ([name, room], i) => [name, planFor(room, i, name as RoomName)] as const,
)

describe("what a room stands on", () => {
  test.each(all)("no platform of %s hangs in the air", (_, plan) => {
    const cells = createCells(plan.grid)
    const isHeld = (column: number, row: number) =>
      cells.isStone(column, row) || cells.at(column, row) === "platform"
    for (const { from, to, row, anchors } of planFootings(cells, plan.seed)) {
      expect(anchors.length).toBeGreaterThan(0)
      for (const { x, y } of anchors) {
        // Just beside, below or above the anchor there is something firm.
        const [column, at] = [x / CELL, y / CELL]
        const around = [
          [Math.floor(column), Math.floor(at)],
          [Math.floor(column), Math.ceil(at) - 1],
          [Math.ceil(column) - 1, Math.floor(at)],
        ]
        const isOwn = ([c, r]: number[]) => r === row && c >= from && c < to
        expect(
          around.some((one) => !isOwn(one) && isHeld(one[0], one[1])),
        ).toBe(true)
      }
    }
  })
})

describe.concurrent("the glass of a room", { timeout: 30_000 }, () => {
  test.each(all)("%s has no more panes than can be counted", (_, plan) => {
    const { sheets } = cutRoom(plan)
    const count = LAYER_NAMES.reduce(
      (sum, name) => sum + sheets[name].cutPanes(0.5).list.length,
      0,
    )
    expect(count).toBeLessThan(MOST_PANES)
  })

  const plan = planFor({ picture: PLAIN_ROOM })
  const size = { width: STAGE_WIDTH, height: STAGE_HEIGHT }
  const ground = tilesOf("ground", size)
  let frame: RoomFrame
  let tiles: ReturnType<typeof paintTile>[]
  beforeAll(() => {
    frame = paintFrame(plan)
    tiles = ground.map((_, tile) => paintTile(plan, "ground", tile))
  }, 60000)

  /** What the ground is at a place: how bright, how solid, and which pane. */
  const groundAt = (x: number, y: number) => {
    const tile = ground.findIndex(
      (area) =>
        x >= area.x &&
        y >= area.y &&
        x < area.x + area.width &&
        y < area.y + area.height,
    )
    const area = ground[tile]
    const maps = tiles[tile]
    if (!maps) return { bright: 0, isGold: false, isThere: false }
    const { density } = LAYERS.ground
    const across = area.width * density
    const i =
      (Math.floor((y - area.y) * density) * across +
        Math.floor((x - area.x) * density)) *
      4
    const [red, green, blue] = maps.glass.subarray(i, i + 3)
    return {
      bright: (red * 0.3 + green * 0.55 + blue * 0.15) / 255,
      isGold: red > blue,
      isThere: maps.glass[i + 3] > 0,
    }
  }
  /** The places a little below the tops of all cells of a kind. */
  const topsOf = (kind: Cell) =>
    plan.grid.flatMap((cells, row) =>
      cells.flatMap((cell, column) =>
        cell === kind && row > 0 && plan.grid[row - 1][column] === "empty"
          ? [groundAt(column * CELL + CELL / 2, row * CELL + 8)]
          : [],
      ),
    )
  it("has gold on what is solid, and none on what one can drop through", () => {
    expect(topsOf("solid").every(({ isGold }) => isGold)).toBe(true)
    expect(topsOf("platform").some(({ isGold }) => isGold)).toBe(false)
  })
  test.each(["solid", "platform"] as const)(
    "glass is seen wherever one can stand (%s)",
    (kind) => {
      const tops = topsOf(kind)
      expect(tops.length).toBeGreaterThan(0)
      expect(tops.every(({ isThere }) => isThere)).toBe(true)
    },
  )

  test("a piece is painted the same each time", () => {
    const again = paintTile(plan, "ground", 0)
    expect(Buffer.compare(again!.glass, tiles[0]!.glass)).toBe(0)
    expect(Buffer.compare(again!.detail, tiles[0]!.detail)).toBe(0)
  })

  test("the haze of its fights has the color of the part that it is in", () => {
    const hazeIn = (home: number) => paintFrame({ ...plan, home }).haze.color
    const [kitchens, night, attic] = [0, 1, 2].map(hazeIn)
    expect(kitchens[0]).toBeGreaterThan(kitchens[2])
    expect(night[2]).toBeGreaterThan(night[0])
    expect(attic[2] / attic[0]).toBeGreaterThan(kitchens[2] / kitchens[0])
  })

  test("it is green out on the roofs, and not as blue as in the library", () => {
    const over = paintFrame({ ...plan, home: 3, mood: "tiles" }).haze
    const [red, green, blue] = over.color
    expect(over.isOutside).toBe(true)
    expect(green).toBeGreaterThan(Math.max(red, blue))
  })

  test("light comes in through the window, and not through stone", () => {
    const { shine, clear } = frame
    expect(shine.some((value) => value > 0)).toBe(true)
    const underFloor = Math.floor(
      (clear.length * (STAGE_HEIGHT - 5)) / STAGE_HEIGHT,
    )
    expect(clear[underFloor]).toBeLessThan(
      clear[(clear.length + AIR_COLUMNS) / 2],
    )
  })
})
