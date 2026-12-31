import type { TextureSource } from "pixi.js"
import { canPack, pack, type Parcel, unpack } from "@/src/draw/glass/pack"

/**
 * A page is packed once it was away for so long. Some are soon turned back to, and as the
 * game starts, the threads have the first room to paint.
 */
const PACKED_AFTER_MS = 10_000

/**
 * Packs the pixels of a page while it is far from being seen. All pages take 230 MB, and
 * less than half of that packed. To paint one again takes a second, and to unpack it a
 * tenth of that.
 */
export const createPacked = (sources: readonly TextureSource[]) => {
  let packed: Promise<Parcel[]> | null = null
  let isAway = false
  let timer = 0
  // Pixi keeps what they were made with, and the pixels with it.
  for (const source of sources) Object.assign(source, { options: null })

  const packAll = async () => {
    packed ??= Promise.all(sources.map(({ resource }) => pack(resource)))
    await packed
    if (isAway) for (const source of sources) source.resource = null
  }

  return {
    rest() {
      isAway = true
      if (!canPack) return
      timer = window.setTimeout(() => void packAll(), PACKED_AFTER_MS)
    },
    /** Tells whether they are there, and still wanted. */
    async wake(): Promise<boolean> {
      isAway = false
      window.clearTimeout(timer)
      if (packed && !sources.every(({ resource }) => resource)) {
        const pixels = await Promise.all((await packed).map(unpack))
        if (isAway) return false
        for (const [i, source] of sources.entries()) source.resource = pixels[i]
      }
      return !isAway
    },
  }
}
