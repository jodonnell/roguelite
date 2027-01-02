import type { PaintedPlate } from "./paintPlate"

/*
 * Painted pages are kept in the browser's own cache for the next visit. To unpack one
 * takes a tenth of the time that it takes to paint it. They are a help and no more: where
 * the cache is forbidden, full or broken, pages are painted as if there were none.
 */

/** Others may live at the same address, so what is ours has a name. */
const OURS = "glass belfry pages "
/** Nothing is kept if the browser has less room than this left: saves need it more. */
const LEAST_ROOM = 500e6
/** If the cache takes longer than this to answer, the page is painted instead. */
const LONGEST_MS = 1000

const VIEWS = { Uint8Array, Uint16Array, Float32Array } as const
type ViewName = keyof typeof VIEWS
type View = InstanceType<(typeof VIEWS)[ViewName]>
/** How each of its lists goes into one row of bytes. All else is written as it is. */
type Told = Readonly<{
  rest: object
  views: readonly (readonly [key: string, kind: ViewName, bytes: number])[]
}>

const nameOfView = (view: View) => view.constructor.name as ViewName

/** All of it in one row of bytes: how long the first part is, what is where, the lists. */
export const writePlate = (plate: PaintedPlate): Blob => {
  const all = Object.entries(plate)
  const views = all.filter(
    (one): one is [string, View & ArrayBufferView<ArrayBuffer>] =>
      ArrayBuffer.isView(one[1]),
  )
  const told: Told = {
    rest: Object.fromEntries(all.filter(([, one]) => !ArrayBuffer.isView(one))),
    views: views.map(([key, view]) => [key, nameOfView(view), view.byteLength]),
  }
  const head = new TextEncoder().encode(JSON.stringify(told))
  return new Blob([
    Uint32Array.of(head.length),
    head,
    ...views.map(([, view]) => view),
  ])
}

/** The page again. It throws if anything is missing. */
export const readPlate = (bytes: ArrayBuffer): PaintedPlate => {
  const [length] = new Uint32Array(bytes, 0, 1)
  let at = 4 + length
  const { rest, views }: Told = JSON.parse(
    new TextDecoder().decode(new Uint8Array(bytes, 4, length)),
  )
  const lists = views.map(([key, kind, size]) => {
    const part = bytes.slice(at, at + size)
    at += size
    return [key, new VIEWS[kind](part)]
  })
  if (at !== bytes.byteLength) throw new Error("A kept page isn't whole")
  return { ...rest, ...Object.fromEntries(lists) } as PaintedPlate
}

type Kept = Readonly<{
  find: (name: string) => Promise<PaintedPlate | null>
  /** Takes what `writePlate` makes. */
  keep: (name: string, plate: Blob) => Promise<void>
}>

/** Each version of the game has its own. Those of others are thrown away. */
export const openKept = (
  version: string,
  storage: () => CacheStorage = () => caches,
): Kept => {
  const opening = (async () => {
    // While the game is being made, its pages change and its version doesn't.
    if (!/^[0-9a-f]{40}$/.test(version)) return null
    const all = storage()
    for (const name of await all.keys()) {
      if (name.startsWith(OURS) && name !== OURS + version)
        await all.delete(name)
    }
    return all.open(OURS + version)
  })().catch(() => null)
  const addressOf = (name: string) => `https://kept/${name}`

  return {
    async find(name) {
      const reading = async () => {
        const found = await (await opening)?.match(addressOf(name))
        if (!found?.body) return null
        const open = found.body.pipeThrough(new DecompressionStream("gzip"))
        return readPlate(await new Response(open).arrayBuffer())
      }
      const late = new Promise<null>((resolve) => {
        setTimeout(() => resolve(null), LONGEST_MS)
      })
      return Promise.race([reading().catch(() => null), late])
    },
    async keep(name, plate) {
      try {
        const cache = await opening
        if (!cache) return
        const { quota = 0, usage = 0 } = await navigator.storage.estimate()
        if (quota - usage < LEAST_ROOM) return
        const packed = plate.stream().pipeThrough(new CompressionStream("gzip"))
        await cache.put(addressOf(name), new Response(packed))
      } catch {
        // It is painted again next time.
      }
    },
  }
}
