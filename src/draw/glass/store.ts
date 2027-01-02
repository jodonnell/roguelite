import type { Renderer, TextureSource } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import type { Cover } from "./cover"
import { type Job, nameOf } from "./jobs"
import { LAYERS, tilesOf } from "./layers"
import type { createPainters } from "./painters"
import { createTileSources, type TileSources } from "./scene"

/*
 * Keeps the pieces of rooms that are painted, on the graphics card and nowhere
 * else. It has room for so many: those that are wanted the least are painted
 * again when they are.
 */

/** Rooms and what is around them take up no more than this. */
const MOST_BYTES = 165e6
/** Four for each of two maps. */
const PIXEL_BYTES = 8

type TileJob = Job<"tile">
type Painted = Readonly<{ sources: TileSources; cover: Cover }>
type Kept = Readonly<{
  /** Null if there is nothing in this piece. */
  painted: Painted | null
  bytes: number
  waiting: Set<TextureSource>
}>

/** Lets go of the pixels as soon as the graphics card has them. */
const send = (renderer: Renderer, source: TextureSource) => {
  source.autoGarbageCollect = false
  renderer.texture.initSource(source)
  source.resource = null
  // Pixi keeps what it was made with, and the pixels with it.
  Object.assign(source, { options: null })
}

const pixelsOf = ({ plan, layer, tile }: TileJob) => {
  const { grid } = plan
  const size = { width: grid[0].length * CELL, height: grid.length * CELL }
  const { width, height } = tilesOf(layer, size)[tile]
  const { density } = LAYERS[layer]
  return {
    width: Math.round(width * density),
    height: Math.round(height * density),
  }
}

export const createStore = (painters: ReturnType<typeof createPainters>) => {
  const kept = new Map<string, Kept>()
  /** What is wanted and isn't kept yet, the most urgent first. */
  let missing: TileJob[] = []

  const forget = (name: string) => {
    const tile = kept.get(name)
    for (const source of Object.values(tile?.painted?.sources ?? {}))
      source.destroy()
    kept.delete(name)
  }

  return {
    /**
     * Says what is wanted, the most urgent first, and tells what of it still has
     * to be painted. `drop` hears of each piece that is let go of.
     */
    want(jobs: readonly TileJob[], drop: (name: string) => void): TileJob[] {
      let bytes = 0
      const names = new Set<string>()
      missing = []
      for (const job of jobs) {
        const name = nameOf(job)
        if (names.has(name)) continue
        const { width, height } = pixelsOf(job)
        const known = kept.get(name)
        bytes += known ? known.bytes : width * height * PIXEL_BYTES
        if (bytes > MOST_BYTES) break
        names.add(name)
        if (!known) missing.push(job)
      }
      for (const name of kept.keys()) {
        if (names.has(name)) continue
        drop(name)
        forget(name)
      }
      return missing
    },
    /** Takes what has been painted since. */
    collect() {
      missing = missing.filter((job) => {
        if (!painters.has(job)) return true
        const maps = painters.take(job)
        const { width, height } = pixelsOf(job)
        const sources = maps ? createTileSources(maps, width, height) : null
        kept.set(nameOf(job), {
          painted: maps && sources ? { sources, cover: maps.cover } : null,
          bytes: maps ? width * height * PIXEL_BYTES : 0,
          waiting: new Set(Object.values(sources ?? {})),
        })
        return false
      })
    },
    /** Sends one map to the graphics card. Tells whether there was one. */
    upload(renderer: Renderer, urgent: readonly string[]): boolean {
      const names = [...urgent, ...kept.keys()]
      for (const name of names) {
        const waiting = kept.get(name)?.waiting
        const [next] = waiting ?? []
        if (!waiting || !next) continue
        send(renderer, next)
        waiting.delete(next)
        return true
      }
      return false
    },
    /** The piece, if it can be shown: undefined if it is still to come. */
    get(name: string): Painted | null | undefined {
      const tile = kept.get(name)
      return tile && tile.waiting.size === 0 ? tile.painted : undefined
    },
    bytes: () => [...kept.values()].reduce((sum, one) => sum + one.bytes, 0),
  }
}
