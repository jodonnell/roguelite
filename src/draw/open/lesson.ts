import type { SaveStorage } from "@/src/session/save"

/*
 * A word at the lord that lies open, for whoever doesn't know the sign yet: once in a
 * fight, the first time, and never again once the hero has struck it then.
 */

const KEY = "struckOpen"

export const createLesson = (storage: SaveStorage) => {
  let isKnown = storage.getItem(KEY) !== null
  let was: "waits" | "shows" | "over" = "waits"
  return {
    /** For a new fight. */
    begin() {
      was = "waits"
    },
    step(isOpen: boolean, isStruck: boolean) {
      if (isOpen && isStruck && !isKnown) {
        isKnown = true
        storage.setItem(KEY, "1")
      }
      if (isOpen && was === "waits") was = "shows"
      if (!isOpen && was === "shows") was = "over"
    },
    isShown: () => was === "shows" && !isKnown,
  }
}
