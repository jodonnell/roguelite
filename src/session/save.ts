import { createLegacy, type Legacy } from "@/src/sim/legacy"

export type SaveStorage = Pick<Storage, "getItem" | "setItem">

const KEY = "legacy"

/** Whether two values are of the same kind: both numbers, both lists. */
const isAlike = (a: unknown, b: unknown) =>
  typeof a === typeof b &&
  Array.isArray(a) === Array.isArray(b) &&
  (a === null) === (b === null)

/** Reads the save. If there is none, or it makes no sense, it begins anew. */
export const loadLegacy = (storage: SaveStorage, seed: number): Legacy => {
  const fresh = createLegacy(seed)
  try {
    const saved = JSON.parse(storage.getItem(KEY) ?? "{}") as Partial<Legacy>
    const legacy: Legacy = { ...fresh, ...saved }
    const isSound = (Object.keys(fresh) as (keyof Legacy)[]).every((key) =>
      isAlike(legacy[key], fresh[key]),
    )
    return isSound ? legacy : fresh
  } catch {
    return fresh
  }
}

export const saveLegacy = (storage: SaveStorage, legacy: Legacy) => {
  try {
    storage.setItem(KEY, JSON.stringify(legacy))
  } catch {
    // It may be full or forbidden. The game goes on without it.
  }
}
