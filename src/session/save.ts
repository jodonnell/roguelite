import { createGuild, type Guild } from "@/src/sim/guild"

export type SaveStorage = Pick<Storage, "getItem" | "setItem">

const KEY = "guild"

/** Whether two values are of the same kind: both numbers, both lists. */
const isAlike = (a: unknown, b: unknown) =>
  typeof a === typeof b &&
  Array.isArray(a) === Array.isArray(b) &&
  (a === null) === (b === null)

/** Reads the save. If there is none, or it makes no sense, it begins anew. */
export const loadGuild = (storage: SaveStorage, seed: number): Guild => {
  const fresh = createGuild(seed)
  try {
    const saved = JSON.parse(storage.getItem(KEY) ?? "{}") as Partial<Guild>
    const guild: Guild = { ...fresh, ...saved }
    const isSound = (Object.keys(fresh) as (keyof Guild)[]).every((key) =>
      isAlike(guild[key], fresh[key]),
    )
    return isSound ? guild : fresh
  } catch {
    return fresh
  }
}

export const saveGuild = (storage: SaveStorage, guild: Guild) => {
  try {
    storage.setItem(KEY, JSON.stringify(guild))
  } catch {
    // It may be full or forbidden. The game goes on without it.
  }
}
