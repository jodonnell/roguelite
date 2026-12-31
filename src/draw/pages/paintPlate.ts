import {
  AIR_COLUMNS,
  AIR_ROWS,
  CLEAR_AIR,
  describePanes,
  findShine,
  type Painted,
} from "@/src/draw/glass/paint"
import { type Maps, shade } from "@/src/draw/glass/shade"
import { createSheet } from "@/src/draw/glass/sheet"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import { type PlateName, plates } from "./plates"
import type { Plate } from "./plates/plate"

/** Points to a pixel each way, from which the lines between panes are found. */
const FINE = 2

/** A page of glass, and which of its panes are lit together. */
export type PaintedPlate = Omit<Painted, "window" | "small" | "chains"> &
  Readonly<{
    groups: readonly string[]
    /** The number of its group for each pane. */
    groupOf: Uint16Array<ArrayBuffer>
    /**
     * For a plate of pieces: the picture itself, lit, and see-through around them.
     * Four bytes to a pixel, with the alpha already in the colors.
     */
    pieces: Uint8Array<ArrayBuffer> | null
  }>

const LIT = 1.08

const takePieces = ({ glass, detail }: Maps): Uint8Array<ArrayBuffer> => {
  const pieces = new Uint8Array(glass.length)
  for (let i = 0; i < glass.length; i += 4) {
    const isPane = detail[i + 2] + detail[i + 3] > 0
    const clear = glass[i + 3] / 255
    const alpha = isPane ? 1 : 1 - clear
    if (alpha === 0) continue
    const light = isPane ? 1 + (LIT - 1) * clear : alpha
    for (let part = 0; part < 3; part += 1) {
      pieces[i + part] = Math.min(255, glass[i + part] * light)
    }
    pieces[i + 3] = 255 * alpha
  }
  return pieces
}

/** Cuts a page into its panes, and tells which of them go together. */
export const cutPlate = (name: PlateName) => {
  const { draw }: Plate = plates[name]
  const sheet = createSheet(STAGE_WIDTH, STAGE_HEIGHT)
  const groups: string[] = []
  /** The group of each shape. Shapes are counted from 1. */
  const ofShape = [0]
  draw((group, place = { x: 0, y: 0, scale: 1 }) => {
    if (!groups.includes(group)) groups.push(group)
    const number = groups.indexOf(group)
    const cut = sheet.cutterAt(place)
    return (points, glass) => {
      ofShape.push(number)
      cut(points, glass)
    }
  })
  const panes = sheet.cutPanes(FINE)
  const groupOf = Uint16Array.from(panes.list, ({ shape }) => ofShape[shape])
  return { panes, groups, groupOf }
}

/** Paints a page. It takes about a second, so it is done away from the game. */
export const paintPlate = (name: PlateName): PaintedPlate => {
  const { sun, isPieces }: Plate = plates[name]
  const { panes, groups, groupOf } = cutPlate(name)
  const maps = shade(panes, FINE)
  return {
    ...maps,
    ...describePanes(panes),
    ...findShine(maps, panes),
    clear: new Float32Array(AIR_COLUMNS * AIR_ROWS).fill(CLEAR_AIR),
    sun,
    lamps: [],
    pieces: isPieces ? takePieces(maps) : null,
    groups,
    groupOf,
  }
}
