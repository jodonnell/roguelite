import { CELL, isStoneAt, SCREEN_COLUMNS, SCREEN_ROWS } from "@/src/sim/grid"
import { scatter } from "./noise"
import {
  type Chain,
  cutRoom,
  type Lamp,
  HEIGHT,
  type RoomPlan,
  WIDTH,
} from "./room"
import { type Maps, shade } from "./shade"
import type { Panes } from "./sheet"

/** The light in the air of a room is worked out in blocks of this many pixels. */
export const BLOCK = 12
export const AIR_COLUMNS = WIDTH / BLOCK
export const AIR_ROWS = HEIGHT / BLOCK
/** Points to a pixel each way, from which the lines between panes are found. */
const FINE = 2

type Place = Readonly<{ x: number; y: number }>

/** All that is needed to show a room. It is painted once, away from the game. */
export type Painted = Readonly<
  Maps & {
    /** How many panes there are. Each of the next four has a value for each. */
    count: number
    paneX: Float32Array<ArrayBuffer>
    paneY: Float32Array<ArrayBuffer>
    /** How much of its light a pane has while it is unlit. */
    unlit: Float32Array<ArrayBuffer>
    /** From 0 to 1, by which panes differ from each other. */
    chance: Float32Array<ArrayBuffer>
    /** The colored light that comes in through each block, once it is lit. */
    shine: Float32Array<ArrayBuffer>
    /** The pane that it comes through. */
    shinePane: Uint16Array<ArrayBuffer>
    /** How much of the light each block lets on. */
    clear: Float32Array<ArrayBuffer>
    sun: Place
    /** The middle of the window. */
    window: Place
    /** All of it alight, at half the size: four bytes to a pixel. */
    small: Uint8Array<ArrayBuffer>
    lamps: readonly Lamp[]
    chains: readonly Chain[]
  }
>

/** The rest lets less of the light on. Rounded as it is in `clear`. */
export const CLEAR_AIR = Math.fround(0.978)
export const STONE = 0.84
const PLATFORM = 0.8

/** Finds the light that comes in through each block, and through which pane. */
export const findShine = (
  { glass, detail }: Maps,
  { list }: Panes,
): Pick<Painted, "shine" | "shinePane"> => {
  const blocks = AIR_COLUMNS * AIR_ROWS
  const shine = new Float32Array(blocks * 3)
  const shinePane = new Uint16Array(blocks)
  for (let block = 0; block < blocks; block += 1) {
    const x = (block % AIR_COLUMNS) * BLOCK
    const y = Math.floor(block / AIR_COLUMNS) * BLOCK
    let samples = 0
    for (let v = 1; v < BLOCK; v += 3) {
      for (let u = 1; u < BLOCK; u += 3) {
        const i = (y + v) * WIDTH + x + u
        const id = detail[i * 4 + 2] + detail[i * 4 + 3] * 256
        samples += 1
        if (!list[id].shines) continue
        shinePane[block] = id
        const part = glass[i * 4 + 3] / 255 / 255
        for (let color = 0; color < 3; color += 1) {
          shine[block * 3 + color] += glass[i * 4 + color] * part
        }
      }
    }
    for (let color = 0; color < 3; color += 1) {
      shine[block * 3 + color] /= samples
    }
  }
  return { shine, shinePane }
}

/** What is to be known of each pane, by its number. */
export const describePanes = ({
  list,
}: Panes): Pick<Painted, "count" | "paneX" | "paneY" | "unlit" | "chance"> => ({
  count: list.length,
  paneX: Float32Array.from(list, ({ x }) => x),
  paneY: Float32Array.from(list, ({ y }) => y),
  unlit: Float32Array.from(list, ({ unlit }) => unlit),
  chance: Float32Array.from(list, (_, id) => scatter(id, 7)),
})

/** How many pixels of a room go into one of its small picture, each way. */
export const SMALLER = 2

const shrink = (glass: Uint8Array) => {
  const across = WIDTH / SMALLER
  const small = new Uint8Array((across * HEIGHT * 4) / SMALLER)
  for (let i = 0; i < small.length; i += 1) {
    const pixel = i >> 2
    const x = (pixel % across) * SMALLER
    const y = Math.floor(pixel / across) * SMALLER
    let sum = 0
    for (let v = 0; v < SMALLER; v += 1) {
      for (let u = 0; u < SMALLER; u += 1) {
        sum += glass[((y + v) * WIDTH + x + u) * 4 + (i & 3)]
      }
    }
    small[i] = i % 4 === 3 ? 255 : sum / SMALLER ** 2
  }
  return small
}

export const paintRoom = (plan: RoomPlan): Painted => {
  const { sheet, sun, window, lamps, chains } = cutRoom(plan)
  const panes = sheet.cutPanes(FINE)
  const maps = shade(panes, FINE)

  const firstColumn = plan.screen.column * SCREEN_COLUMNS
  const firstRow = plan.screen.row * SCREEN_ROWS
  const clear = new Float32Array(AIR_COLUMNS * AIR_ROWS).fill(CLEAR_AIR)
  for (let block = 0; block < clear.length; block += 1) {
    const x = (block % AIR_COLUMNS) * BLOCK
    const y = Math.floor(block / AIR_COLUMNS) * BLOCK
    const column = firstColumn + Math.floor(x / CELL)
    const cell = plan.grid[firstRow + Math.floor(y / CELL)][column]
    const [middleX, middleY] = [
      firstColumn * CELL + x + BLOCK / 2,
      firstRow * CELL + y + BLOCK / 2,
    ]
    if (isStoneAt(plan.grid, middleX, middleY)) clear[block] = STONE
    if (cell === "platform" && y % CELL < BLOCK * 2) clear[block] = PLATFORM
  }

  return {
    ...maps,
    ...describePanes(panes),
    ...findShine(maps, panes),
    clear,
    sun,
    window,
    small: shrink(maps.glass),
    lamps,
    chains,
  }
}
