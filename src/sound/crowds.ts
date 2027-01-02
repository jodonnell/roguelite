import type { Cue } from "./cues"
import { rankOf } from "./first"

/** What sounds at most this many times at once. What comes on top is left out. */
const MOST: Partial<Record<Cue["type"], number>> = {
  antic: 3,
  burst: 4,
  clang: 3,
  coin: 3,
  crushed: 2,
  foeFell: 3,
  foeHit: 4,
  furniture: 4,
  knack: 4,
  knock: 3,
  propHit: 3,
  upgrade: 3,
  wardBroke: 2,
  wax: 2,
  whistle: 2,
}
/** What begins within this time is heard as one. */
const AT_ONCE_SECONDS = 0.09

/**
 * Keeps count of what began just now. Many of one kind are to be together only a little
 * louder than one, whether they come in one step or right after each other.
 */
export const createCrowds = () => {
  const began = new Map<Cue["type"], number[]>()
  return {
    /** How loud this one may be, as a part of what it says: 0 if there are too many. */
    share(cue: Cue, now: number): number {
      const { type } = cue
      const most = MOST[type]
      // Furniture warns too, and no warning is ever left out.
      if (!most || rankOf(cue) === "warning") return 1
      const lately = (began.get(type) ?? []).filter(
        (at) => now - at < AT_ONCE_SECONDS,
      )
      const isLeftOut = lately.length >= most
      began.set(type, isLeftOut ? lately : [...lately, now])
      return isLeftOut ? 0 : 1 / (lately.length + 1)
    },
  }
}
