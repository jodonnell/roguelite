import { createLegacy, type Legacy } from "@/src/sim/legacy"

export type SaveStorage = Pick<Storage, "getItem" | "setItem">

const KEY = "legacy"

/** Reads the save. If there is none, or it makes no sense, it begins anew. */
export const loadLegacy = (storage: SaveStorage, seed: number): Legacy => {
  const fresh = createLegacy(seed)
  try {
    const saved = JSON.parse(storage.getItem(KEY) ?? "{}") as Partial<Legacy>
    return { ...fresh, ...saved }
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
