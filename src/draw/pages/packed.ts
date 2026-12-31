import type { TextureSource } from "pixi.js"
import { createThread } from "@/src/draw/glass/thread"
import PackWorker from "./packWorker?worker&inline"

export type Parcel = Readonly<{
  bytes: Uint8Array<ArrayBuffer>
  isPacked: boolean
}>

let turn: ((parcel: Parcel) => Promise<Parcel>) | null = null
/**
 * A page is packed once it was away for so long. Some are soon turned back to, and as the
 * game starts, the threads have the first room to paint.
 */
const PACKED_AFTER_MS = 10_000
/** Browsers that are too old for it keep the pixels as they are. */
const canPack = typeof CompressionStream === "function"

/**
 * Packs the pixels of a page while it is far from being seen. All pages take 230 MB, and
 * less than half of that packed. To paint one again takes a second, and to unpack it a
 * tenth of that. Both are done on another thread.
 */
export const createPacked = (sources: readonly TextureSource[]) => {
  let packed: Promise<Parcel[]> | null = null
  let isAway = false
  let timer = 0
  // Pixi keeps what they were made with, and the pixels with it.
  for (const source of sources) Object.assign(source, { options: null })

  const turnAll = (parcels: readonly Parcel[]) => {
    const other = (turn ??= createThread(
      () => new PackWorker(),
      // Without another thread, they stay as they are.
      (parcel) => parcel,
    ))
    return Promise.all(parcels.map(other))
  }

  const pack = async () => {
    packed ??= turnAll(
      sources.map(({ resource }) => ({ bytes: resource, isPacked: false })),
    )
    await packed
    if (isAway) for (const source of sources) source.resource = null
  }

  return {
    rest() {
      isAway = true
      if (canPack) timer = window.setTimeout(() => void pack(), PACKED_AFTER_MS)
    },
    /** Tells whether they are there, and still wanted. */
    async wake(): Promise<boolean> {
      isAway = false
      window.clearTimeout(timer)
      if (packed && !sources.every(({ resource }) => resource)) {
        const parcels = await turnAll(await packed)
        if (isAway) return false
        for (const [i, source] of sources.entries()) {
          source.resource = parcels[i].bytes
        }
      }
      return !isAway
    },
  }
}
