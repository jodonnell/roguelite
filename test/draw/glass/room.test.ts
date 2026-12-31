import { AIR_COLUMNS, type Painted, paintRoom } from "@/src/draw/glass/paint"
import { cutRoom, HEIGHT, type RoomPlan, WIDTH } from "@/src/draw/glass/room"
import { shade } from "@/src/draw/glass/shade"
import { MOST_PANES } from "@/src/draw/glass/sheet"
import { type WindowName, windows } from "@/src/draw/glass/windows"
import { CELL, type Cell } from "@/src/sim/grid"
import { type RoomName, rooms } from "@/src/sim/rooms"
import { gridWith, type Picture, readPicture } from "@/src/sim/rooms/template"

const names = Object.keys(windows) as WindowName[]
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
/** What each screen of a room is painted from. */
const plansFor = (room: Picture, i = 0): RoomPlan[] => {
  const plan = readPicture(room)
  return plan.screens.map((screen) => ({
    grid: gridWith(plan, plan.doors),
    screen,
    doors: [],
    seed: i * 37 + 5,
    window: names[i % names.length],
    looks: plan,
  }))
}

describe.concurrent("the glass of a room", { timeout: 30_000 }, () => {
  test.each(Object.entries(rooms).map(([name, room], i) => [name, room, i]))(
    "%s is covered, with no more panes than can be counted",
    (name, room, i) => {
      for (const plan of plansFor(room as Picture, i as number)) {
        const { sheet } = cutRoom({ ...plan, name: name as RoomName })
        const { ids, list } = sheet.cutPanes(1)
        expect(ids.every((id) => id > 0)).toBe(true)
        expect(list.length).toBeLessThan(MOST_PANES)
      }
    },
  )

  const [plan] = plansFor({ picture: PLAIN_ROOM })
  let painted: Painted
  beforeAll(() => {
    painted = paintRoom(plan)
  })

  /** How bright a pixel is, lit or not, from 0 to 1. */
  const brightness = (x: number, y: number, isLit: boolean) => {
    const i = (y * WIDTH + x) * 4
    const { glass, detail, unlit } = painted
    const part = isLit ? 1 : unlit[detail[i + 2] + detail[i + 3] * 256]
    const [red, green, blue] = glass.subarray(i, i + 3)
    return ((red * 0.3 + green * 0.55 + blue * 0.15) / 255) * part
  }
  /** The middle brightness of all cells of a kind, some way below their tops. */
  const brightnessOf = (kind: Cell, down: number, isLit: boolean) => {
    const found = plan.grid
      .flatMap((cells, row) =>
        cells.flatMap((cell, column) =>
          cell === kind && row > 0 && plan.grid[row - 1][column] === "empty"
            ? [brightness(column * CELL + CELL / 2, row * CELL + down, isLit)]
            : [],
        ),
      )
      .sort((a, b) => a - b)
    return found[Math.floor(found.length / 2)]
  }
  const LIP = 8

  test.each([true, false])(
    "what can be stood on is far brighter than the wall (lit: %s)",
    (isLit) => {
      const wall = brightnessOf("empty", CELL / 2, isLit)
      expect(brightnessOf("solid", LIP, isLit)).toBeGreaterThan(wall * 2)
      expect(brightnessOf("platform", LIP, isLit)).toBeGreaterThan(wall * 2)
    },
  )

  test("a room is painted the same each time", () => {
    // As roughly as this, it takes a fifth of the time.
    const paintRoughly = () => shade(cutRoom(plan).sheet.cutPanes(1), 4)
    const [once, again] = [paintRoughly(), paintRoughly()]
    expect(Buffer.compare(again.glass, once.glass)).toBe(0)
    expect(Buffer.compare(again.detail, once.detail)).toBe(0)
  })

  test("light comes in through the window, and not through stone", () => {
    const { shine, clear } = painted
    expect(shine.some((value) => value > 0)).toBe(true)
    const underFloor = Math.floor((clear.length * (HEIGHT - 5)) / HEIGHT)
    expect(clear[underFloor]).toBeLessThan(
      clear[(clear.length + AIR_COLUMNS) / 2],
    )
  })
})
