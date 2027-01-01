import type { SaveStorage } from "@/src/session/save"

/** Words that explain something are read a few times, and then one knows. */
export const createFewTimes = (
  storage: SaveStorage,
  key: string,
  times: number,
) => {
  let left = times - Number(storage.getItem(key) ?? 0)
  return {
    /** Whether to say it once more, which counts. */
    ask() {
      if (left <= 0) return false
      left -= 1
      storage.setItem(key, String(times - left))
      return true
    },
  }
}
