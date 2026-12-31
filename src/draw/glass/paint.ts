import { CELL, SCREEN_COLUMNS, SCREEN_ROWS } from "@/src/sim/grid"
import { scatter } from "./noise"
import { cutRoom, HEIGHT, type RoomPlan, WIDTH } from "./room"
import { type Maps, shade } from "./shade"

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
    lamps: readonly Place[]
  }
>

/** The rest lets less of the light on. Rounded as it is in `clear`. */
export const CLEAR_AIR = Math.fround(0.978)
export const STONE = 0.84
const PLATFORM = 0.8

export const paintRoom = (plan: RoomPlan): Painted => {
  const { sheet, sun, lamps } = cutRoom(plan)
  const panes = sheet.cutPanes(FINE)
  const { list } = panes
  const maps = shade(panes, FINE)

  const firstColumn = plan.screen.column * SCREEN_COLUMNS
  const firstRow = plan.screen.row * SCREEN_ROWS
  const blocks = AIR_COLUMNS * AIR_ROWS
  const shine = new Float32Array(blocks * 3)
  const shinePane = new Uint16Array(blocks)
  const clear = new Float32Array(blocks).fill(CLEAR_AIR)
  for (let block = 0; block < blocks; block += 1) {
    const x = (block % AIR_COLUMNS) * BLOCK
    const y = Math.floor(block / AIR_COLUMNS) * BLOCK
    const cell =
      plan.grid[firstRow + Math.floor(y / CELL)][
        firstColumn + Math.floor(x / CELL)
      ]
    if (cell === "solid") clear[block] = STONE
    if (cell === "platform" && y % CELL < BLOCK * 2) clear[block] = PLATFORM
    let samples = 0
    for (let v = 1; v < BLOCK; v += 3) {
      for (let u = 1; u < BLOCK; u += 3) {
        const i = (y + v) * WIDTH + x + u
        const id = maps.detail[i * 4 + 2] + maps.detail[i * 4 + 3] * 256
        samples += 1
        if (!list[id].shines) continue
        shinePane[block] = id
        const part = maps.glass[i * 4 + 3] / 255 / 255
        for (let color = 0; color < 3; color += 1) {
          shine[block * 3 + color] += maps.glass[i * 4 + color] * part
        }
      }
    }
    for (let color = 0; color < 3; color += 1) {
      shine[block * 3 + color] /= samples
    }
  }

  return {
    ...maps,
    count: list.length,
    paneX: Float32Array.from(list, ({ x }) => x),
    paneY: Float32Array.from(list, ({ y }) => y),
    unlit: Float32Array.from(list, ({ unlit }) => unlit),
    chance: Float32Array.from(list, (_, id) => scatter(id, 7)),
    shine,
    shinePane,
    clear,
    sun,
    lamps,
  }
}
