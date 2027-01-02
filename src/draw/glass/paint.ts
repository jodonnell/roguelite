import { moods, type MoodName } from "@/src/draw/moods"
import { FAR, type Mood } from "@/src/draw/moods/mood"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import { CELL, isStoneAt } from "@/src/sim/grid"
import {
  layerArea,
  LAYER_NAMES,
  type LayerName,
  LAYERS,
  tilesOf,
  toRoom,
} from "./layers"
import { type Cover, coverOf } from "./cover"
import type { Haze } from "./haze"
import { scatter } from "./noise"
import {
  type Chain,
  cutRoom,
  type Lamp,
  type Lantern,
  type RoomGlass,
  type RoomPlan,
} from "./room"
import { type Maps, shade } from "./shade"
import { soften } from "./soften"
import { type Area, createSheet, MOST_PANES, type Panes } from "./sheet"

/** The light in the air of a room is worked out in blocks of this many pixels. */
export const BLOCK = 12
/** So many blocks go into one screen. */
export const AIR_COLUMNS = STAGE_WIDTH / BLOCK
export const AIR_ROWS = STAGE_HEIGHT / BLOCK
/** Points to a pixel each way, from which the lines between panes are found. */
const FINE = 2
/** With so few points it is quickly found which panes there are. */
const ROUGH = 0.5

type Place = Readonly<{ x: number; y: number }>
/** Red, green and blue, from 0 to 1. */
export type Color = readonly [number, number, number]

/** What is to be known of glass to light it. */
export type LitGlass = Readonly<{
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
  /** How many blocks there are in a row. */
  airColumns: number
  sun: Place
}>

/** All that is needed to show a room, but its pictures: they come in pieces. */
export type RoomFrame = LitGlass &
  Readonly<{
    /** The middle of the window. */
    window: Place
    lamps: readonly Lamp[]
    chains: readonly Chain[]
    lanterns: readonly Lantern[]
    /** What it sinks into in a fight: see `findHaze`. */
    haze: Haze
  }>

/** The rest lets less of the light on. Rounded as it is in `clear`. */
export const CLEAR_AIR = Math.fround(0.978)
export const STONE = 0.84
const PLATFORM = 0.8

/** Finds the light that comes in through each block, and through which pane. */
export const findShine = (
  { glass, detail }: Maps,
  { list }: Panes,
): Pick<LitGlass, "shine" | "shinePane"> => {
  const blocks = AIR_COLUMNS * AIR_ROWS
  const shine = new Float32Array(blocks * 3)
  const shinePane = new Uint16Array(blocks)
  for (let block = 0; block < blocks; block += 1) {
    const x = (block % AIR_COLUMNS) * BLOCK
    const y = Math.floor(block / AIR_COLUMNS) * BLOCK
    let samples = 0
    for (let v = 1; v < BLOCK; v += 3) {
      for (let u = 1; u < BLOCK; u += 3) {
        const i = (y + v) * STAGE_WIDTH + x + u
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
}: Pick<Panes, "list">): Pick<
  LitGlass,
  "count" | "paneX" | "paneY" | "unlit" | "chance"
> => ({
  count: list.length,
  paneX: Float32Array.from(list, ({ x }) => x),
  paneY: Float32Array.from(list, ({ y }) => y),
  unlit: Float32Array.from(list, ({ unlit }) => unlit),
  chance: Float32Array.from(list, (_, id) => scatter(id, 7)),
})

type Layout = Readonly<{
  key: string
  glass: RoomGlass
  size: Readonly<{ width: number; height: number }>
  panes: Readonly<Record<LayerName, Panes>>
  /** What to add to the number of a layer's pane: they are counted together. */
  first: Readonly<Record<LayerName, number>>
}>

const sizeOf = ({ grid }: RoomPlan) => ({
  width: grid[0].length * CELL,
  height: grid.length * CELL,
})

/** A room is painted in many pieces, one after another. */
const MOST_LAYOUTS = 3
let layouts: Layout[] = []

const layOut = (plan: RoomPlan): Layout => {
  const key = JSON.stringify(plan)
  const known = layouts.find((layout) => layout.key === key)
  if (known) return known
  const glass = cutRoom(plan)
  const size = sizeOf(plan)
  const panes: Partial<Record<LayerName, Panes>> = {}
  const first: Partial<Record<LayerName, number>> = {}
  let count = 0
  for (const name of LAYER_NAMES) {
    const cut = glass.sheets[name].cutPanes(ROUGH, layerArea(name, size))
    panes[name] = cut
    first[name] = count
    count += cut.list.length
  }
  if (count > MOST_PANES) throw new Error(`A room has ${count} panes`)
  const layout = { key, glass, size, panes, first } as Layout
  layouts = [layout, ...layouts].slice(0, MOST_LAYOUTS)
  return layout
}

/** Glass that lets light in is in the far wall, or in what stands before it. */
const SHINING = ["wall", "ground"] as const

/** The light that comes in through glass, for each block of the room. */
const findRoomShine = ({ panes, size, first }: Layout, airColumns: number) => {
  const blocks = (airColumns * size.height) / BLOCK
  const shine = new Float32Array(blocks * 3)
  const shinePane = new Uint16Array(blocks)
  for (const name of SHINING) {
    const { ids, width, list } = panes[name]
    if (!list.some(({ shines }) => shines)) continue
    const area = layerArea(name, size)
    const samples = new Uint8Array(blocks)
    const own = new Float32Array(blocks * 3)
    for (let i = 0; i < ids.length; i += 1) {
      const pane = list[ids[i]]
      const x = ((i % width) + 0.5) / ROUGH + area.x
      const y = (Math.floor(i / width) + 0.5) / ROUGH + area.y
      const at = toRoom(name, size, x, y)
      if (at.x < 0 || at.y < 0 || at.x >= size.width || at.y >= size.height) {
        continue
      }
      const block =
        Math.floor(at.y / BLOCK) * airColumns + Math.floor(at.x / BLOCK)
      samples[block] += 1
      if (!pane.shines) continue
      shinePane[block] = first[name] + ids[i]
      for (let part = 0; part < 3; part += 1) {
        own[block * 3 + part] += Math.min(1, pane.color[part] * pane.light)
      }
    }
    for (let i = 0; i < own.length; i += 1) {
      // What stands before the wall throws its own light in place of what it hides.
      const light = own[i] / (samples[Math.floor(i / 3)] || 1)
      shine[i] = Math.max(shine[i], light)
    }
  }
  return { shine, shinePane }
}

/** With less of a far wall than this, a room is out of doors. */
const LEAST_WALL = 0.25
/** A few points are enough to know the color of a sky. */
const SKY_POINTS = 1 / 16

/** The color of all that is there of this glass, mixed. Null if most of it is missing. */
const mixOf = ({ ids, list }: Panes): Color | null => {
  const count = new Uint32Array(list.length)
  for (const id of ids) count[id] += 1
  const sum = [0, 0, 0]
  let there = 0
  list.forEach(({ color, light }, id) => {
    if (!color.some((part) => part > 0)) return
    there += count[id]
    color.forEach((part, i) => {
      sum[i] += count[id] * Math.min(1, part * light)
    })
  })
  if (there < ids.length * LEAST_WALL) return null
  const [red, green, blue] = sum.map((part) => part / there)
  return [red, green, blue]
}
/**
 * The color by which one knows a room with half an eye: that of its far wall, or of the
 * sky if it has none. In a fight the whole room sinks into it: see `held` in `scene.ts`.
 */
const findHaze = (plan: RoomPlan, { panes }: Layout): Haze => {
  const ofWall = mixOf(panes.wall)
  if (ofWall) return { color: ofWall, isOutside: false }
  const outside: Mood = moods[plan.outside ?? plan.mood]
  if (outside.haze) return { color: outside.haze, isOutside: true }
  const sky = createSheet(FAR.width, FAR.height)
  outside.sky(sky.cut)
  const ofSky = mixOf(sky.cutPanes(SKY_POINTS))
  return { color: ofSky ?? [0.3, 0.3, 0.3], isOutside: true }
}

export const paintFrame = (plan: RoomPlan): RoomFrame => {
  const layout = layOut(plan)
  const { glass, size, panes } = layout
  const airColumns = size.width / BLOCK
  const clear = new Float32Array((airColumns * size.height) / BLOCK)
  for (let block = 0; block < clear.length; block += 1) {
    const x = (block % airColumns) * BLOCK
    const y = Math.floor(block / airColumns) * BLOCK
    const cell = plan.grid[Math.floor(y / CELL)][Math.floor(x / CELL)]
    const isStone = isStoneAt(plan.grid, x + BLOCK / 2, y + BLOCK / 2)
    const isBoard = cell === "platform" && y % CELL < BLOCK * 2
    clear[block] = isStone ? STONE : isBoard ? PLATFORM : CLEAR_AIR
  }
  // Light goes from pane to pane as they are seen in the room.
  const list = LAYER_NAMES.flatMap((name) =>
    panes[name].list.map((pane) => ({
      ...pane,
      ...toRoom(name, size, pane.x, pane.y),
    })),
  )
  const { sun, window, lamps, chains, lanterns } = glass
  return {
    ...describePanes({ list }),
    ...findRoomShine(layout, airColumns),
    clear,
    airColumns,
    sun,
    window,
    lamps,
    chains,
    lanterns,
    haze: findHaze(plan, layout),
  }
}

/** Lead and shade reach so far: that much around a piece is painted too. */
const MARGIN = 20
/** What is nearest to the eye is blurred by this many of its own pixels, twice. */
const BLUR = 3

/** Takes a piece out of the middle of maps, or null if nothing is in it. */
const crop = (
  { glass, detail }: Maps,
  across: number,
  margin: number,
  width: number,
  height: number,
  first: number,
): Maps | null => {
  const inner = {
    glass: new Uint8Array(width * height * 4),
    detail: new Uint8Array(width * height * 4),
  }
  let hasAny = false
  for (let y = 0; y < height; y += 1) {
    const from = ((y + margin) * across + margin) * 4
    const to = y * width * 4
    inner.glass.set(glass.subarray(from, from + width * 4), to)
    inner.detail.set(detail.subarray(from, from + width * 4), to)
    for (let i = to; i < to + width * 4; i += 4) {
      if (inner.glass[i + 3] === 0) continue
      hasAny = true
      const id = inner.detail[i + 2] + inner.detail[i + 3] * 256 + first
      inner.detail[i + 2] = id & 255
      inner.detail[i + 3] = id >> 8
    }
  }
  return hasAny ? inner : null
}

const paintPart = (
  { glass, panes, first }: Layout,
  name: LayerName,
  area: Area,
  density: number,
): Maps | null => {
  const blur = name === "front" ? BLUR : 0
  const margin = Math.ceil(MARGIN * density) + blur * 2
  const around: Area = {
    x: area.x - margin / density,
    y: area.y - margin / density,
    width: area.width + (margin * 2) / density,
    height: area.height + (margin * 2) / density,
  }
  const cut = glass.sheets[name].cutPanes(FINE * density, around, panes[name])
  const maps = shade(cut, FINE, { ...around, density }, true)
  const across = cut.width / FINE
  if (blur > 0) {
    soften(maps.glass, across, maps.glass.length / 4 / across, blur)
  }
  return crop(
    maps,
    across,
    margin,
    area.width * density,
    area.height * density,
    first[name],
  )
}

export type PaintedTile = Maps & Readonly<{ cover: Cover }>

/** Paints one of the pieces that `tilesOf` a layer tells. */
export const paintTile = (
  plan: RoomPlan,
  name: LayerName,
  tile: number,
): PaintedTile | null => {
  const layout = layOut(plan)
  const area = tilesOf(name, layout.size)[tile]
  const { density } = LAYERS[name]
  const maps = paintPart(layout, name, area, density)
  if (!maps) return null
  const cover = coverOf(maps.glass, area.width * density, area.height * density)
  return { ...maps, cover }
}

/** How many pixels of the world outside are painted for one of its own. */
const FAR_DENSITY = 0.5
export const FAR_SIZE = {
  width: FAR.width * FAR_DENSITY,
  height: FAR.height * FAR_DENSITY,
}
export type FarPart = "sky" | "land"

export const paintFar = (mood: MoodName, part: FarPart) => {
  const sheet = createSheet(FAR.width, FAR.height)
  moods[mood][part](sheet.cut)
  const panes = sheet.cutPanes(FINE * FAR_DENSITY)
  return shade(panes, FINE, { x: 0, y: 0, density: FAR_DENSITY }, true).glass
}

/** A small picture of a room is so wide for each screen of the room. */
const SMALL_DENSITY = 1 / 3
const SMALL_LIGHT = 1.1

export type SmallRoom = Readonly<{
  pixels: Uint8Array<ArrayBuffer>
  width: number
  height: number
}>

/** All of a room, alight and small, as it is seen when the castle is won. */
export const paintSmall = (plan: RoomPlan): SmallRoom => {
  const layout = layOut(plan)
  const { size } = layout
  const width = size.width * SMALL_DENSITY
  const height = size.height * SMALL_DENSITY
  const pixels = new Uint8Array(width * height * 4)
  const area = { x: 0, y: 0, ...size }
  // What is outside of its windows is only light from here.
  const sky = parseInt(moods[plan.outside ?? plan.mood].way[0].slice(1), 16)
  for (let i = 0; i < pixels.length; i += 4) {
    pixels[i] = (sky >> 16) * 0.8
    pixels[i + 1] = ((sky >> 8) & 255) * 0.8
    pixels[i + 2] = (sky & 255) * 0.8
    pixels[i + 3] = 255
  }
  for (const name of ["wall", "hall", "ground"] as const) {
    const maps = paintPart(layout, name, area, SMALL_DENSITY)
    if (!maps) continue
    for (let i = 0; i < pixels.length; i += 4) {
      const there = Math.min(1, maps.glass[i + 3] / 127)
      for (let part = 0; part < 3; part += 1) {
        pixels[i + part] = Math.min(
          255,
          pixels[i + part] * (1 - there) +
            maps.glass[i + part] * there * SMALL_LIGHT,
        )
      }
    }
  }
  return { pixels, width, height }
}
