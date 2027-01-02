import { openKept, readPlate, writePlate } from "@/src/draw/pages/kept"
import type { PaintedPlate } from "@/src/draw/pages/paintPlate"

const VERSION = "0123456789abcdef0123456789abcdef01234567"
const plate = {
  glass: Uint8Array.of(1, 2, 3, 4),
  groupOf: Uint16Array.of(0, 1, 700),
  paneX: Float32Array.of(0.5, -2),
  groups: ["sky", "land"],
  sun: { x: 1, y: 2 },
  pieces: null,
} as unknown as PaintedPlate

/** The browser's own, as far as it is used. */
const createStorage = (...names: string[]) => {
  const all = new Map(names.map((name) => [name, new Map<string, Blob>()]))
  const open = async (name: string) => {
    const inside = all.get(name) ?? new Map<string, Blob>()
    all.set(name, inside)
    return {
      async match(key: string) {
        const found = inside.get(key)
        return found && new Response(found)
      },
      async put(key: string, response: Response) {
        inside.set(key, await response.blob())
      },
    }
  }
  const storage = {
    open,
    keys: async () => [...all.keys()],
    delete: async (name: string) => all.delete(name),
  } as unknown as CacheStorage
  return { storage, names: () => [...all.keys()] }
}
const leaveRoom = (quota: number) =>
  vi.stubGlobal("navigator", {
    storage: { estimate: async () => ({ quota, usage: 0 }) },
  })
afterEach(() => void vi.unstubAllGlobals())

test("a page that was kept is the same again", async () => {
  leaveRoom(1e12)
  const { storage } = createStorage()
  await openKept(VERSION, () => storage).keep("heirs", writePlate(plate))
  const later = openKept(VERSION, () => storage)
  expect(await later.find("heirs")).toEqual(plate)
  expect(await later.find("gate")).toBeNull()
})

test("those of another version are thrown away, and nothing of anybody else", async () => {
  const { storage, names } = createStorage(
    "glass belfry pages old",
    "somebody else's",
  )
  await openKept(VERSION, () => storage).find("heirs")
  expect(names()).toEqual(["somebody else's", `glass belfry pages ${VERSION}`])
})

test("nothing is kept where there is little room", async () => {
  leaveRoom(1e6)
  const { storage } = createStorage()
  const kept = openKept(VERSION, () => storage)
  await kept.keep("heirs", writePlate(plate))
  expect(await kept.find("heirs")).toBeNull()
})

test("without a cache, or with one that fails, there is just nothing in it", async () => {
  const forbidden = openKept(VERSION, () => {
    throw new Error("Forbidden")
  })
  await forbidden.keep("heirs", writePlate(plate))
  expect(await forbidden.find("heirs")).toBeNull()

  const silent = { keys: () => new Promise(() => {}) }
  const never = openKept(VERSION, () => silent as unknown as CacheStorage)
  expect(await never.find("heirs")).toBeNull()
})

test("a page that isn't whole isn't taken", async () => {
  const bytes = await writePlate(plate).arrayBuffer()
  expect(() => readPlate(bytes.slice(0, -1))).toThrow()
})
