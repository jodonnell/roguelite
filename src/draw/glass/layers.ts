import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import type { Area } from "./sheet"

/*
 * A room is painted on several sheets, one behind the other. As the camera goes,
 * those that are farther away go less, by their `pace`. The hero walks on
 * `ground`, which is as large as the room. The others have fewer pixels, by their
 * `density`: they are softer, as what the eye doesn't rest on is.
 */
export const LAYERS = {
  /** The far wall, with its windows. */
  wall: { pace: 0.8, density: 0.6 },
  /** Arches, stairs and furniture between that wall and the ground. */
  hall: { pace: 0.9, density: 0.5 },
  /** Stone, and what can be stood on. */
  ground: { pace: 1, density: 1 },
  /** Large dark shapes at the edges, in front of all. */
  front: { pace: 1.22, density: 0.4 },
} as const
export type LayerName = keyof typeof LAYERS
export const LAYER_NAMES = Object.keys(LAYERS) as LayerName[]

type Size = Readonly<{ width: number; height: number }>

/** Sheets are a little larger than what is seen of them, as they may sway. */
const EDGE = 64
/** About how large the pieces are in which sheets are painted. */
const TILE = { width: 960, height: 540 }

const alongLayer = (at: number, room: number, screen: number, pace: number) => {
  const half = screen / 2
  const way = Math.max(0, room - screen)
  return (
    Math.min(at, half) +
    Math.max(0, Math.min(at - half, way)) * pace +
    Math.max(0, at - half - way)
  )
}
const alongRoom = (at: number, room: number, screen: number, pace: number) => {
  const half = screen / 2
  const way = Math.max(0, room - screen)
  return (
    Math.min(at, half) +
    Math.max(0, Math.min((at - half) / pace, way)) +
    Math.max(0, at - half - way * pace)
  )
}

/**
 * Where something is on a layer that is seen behind a place of the room, when
 * the camera is as near to that place as it can be.
 */
export const toLayer = (name: LayerName, room: Size, x: number, y: number) => ({
  x: alongLayer(x, room.width, STAGE_WIDTH, LAYERS[name].pace),
  y: alongLayer(y, room.height, STAGE_HEIGHT, LAYERS[name].pace),
})
/** The other way round. */
export const toRoom = (name: LayerName, room: Size, x: number, y: number) => ({
  x: alongRoom(x, room.width, STAGE_WIDTH, LAYERS[name].pace),
  y: alongRoom(y, room.height, STAGE_HEIGHT, LAYERS[name].pace),
})

/** All that is painted of a layer. */
export const layerArea = (name: LayerName, room: Size): Area => {
  const edge = name === "ground" ? 0 : EDGE
  const { x, y } = toLayer(name, room, room.width, room.height)
  const even = (value: number) => Math.ceil(value / 2) * 2
  return {
    x: -edge,
    y: -edge,
    width: even(x + edge * 2),
    height: even(y + edge * 2),
  }
}

/** The size of a piece is a multiple of this: so its pixels are whole. */
const WHOLE = 20

const cutTiles = (name: LayerName, room: Size): Area[] => {
  const { x, y, width, height } = layerArea(name, room)
  const columns = Math.max(1, Math.round(width / TILE.width))
  const rows = Math.max(1, Math.round(height / TILE.height))
  const wide = Math.ceil(width / columns / WHOLE) * WHOLE
  const high = Math.ceil(height / rows / WHOLE) * WHOLE
  return Array.from({ length: columns * rows }, (_, i) => ({
    x: x + (i % columns) * wide,
    y: y + Math.floor(i / columns) * high,
    width: wide,
    height: high,
  }))
}

const known = new Map<string, readonly Area[]>()

/** The pieces in which a layer is painted. They share edges, and fill it. */
export const tilesOf = (name: LayerName, room: Size): readonly Area[] => {
  const key = `${name} ${room.width} ${room.height}`
  const tiles = known.get(key) ?? cutTiles(name, room)
  known.set(key, tiles)
  return tiles
}
