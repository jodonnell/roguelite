import PackWorker from "./packWorker?worker&inline"
import { createThread } from "./thread"

type Pixels = Uint8Array<ArrayBuffer>
export type Parcel = Readonly<{ bytes: Pixels; isPacked: boolean }>

/** Browsers that are too old for it can't. */
export const canPack = typeof CompressionStream === "function"

let turn: ((parcel: Parcel) => Promise<Parcel>) | null = null
/** Packs what comes unpacked, and the other way round, on a thread of its own. */
const turned = (parcel: Parcel): Promise<Parcel> => {
  turn ??= createThread(
    () => new PackWorker(),
    // Without another thread, all stays as it is.
    (same) => same,
  )
  return turn(parcel)
}

/** Glass gets four times smaller, or a page of it twice. */
export const pack = (bytes: Pixels) => turned({ bytes, isPacked: false })

/** Takes some 5 ms for a megabyte, where painting that takes 100. */
export const unpack = async (parcel: Parcel): Promise<Pixels> =>
  (await turned(parcel)).bytes
