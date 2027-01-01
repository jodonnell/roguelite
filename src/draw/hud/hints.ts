import type { SaveStorage } from "@/src/session/save"
import { STEPS_PER_SECOND } from "@/src/sim/pace"

/*
 * When a key is shown. Each comes only while it is of use, for a few seconds and a few
 * times, but once in a castle. Whoever still wants to know then finds all of them on the page of the pause.
 */

const SHOWN_STEPS = 6 * STEPS_PER_SECOND
const MOST_TIMES = 3
/** Nobody has read it before this. */
const READ_STEPS = 2 * STEPS_PER_SECOND
/** The next one doesn't come before this. */
const RESTS_STEPS = 20 * STEPS_PER_SECOND
const KEY = "hints"

const load = (storage: SaveStorage): Record<string, number> => {
  try {
    return JSON.parse(storage.getItem(KEY) ?? "{}") ?? {}
  } catch {
    return {}
  }
}

export const createHintTimes = (storage: SaveStorage) => {
  const times = load(storage)
  let now: string | null = null
  let left = 0
  const seen = new Set<string>()
  let rests = 0

  const end = () => {
    now = null
    rests = RESTS_STEPS
  }
  const set = (what: string, count: number) => {
    times[what] = count
    storage.setItem(KEY, JSON.stringify(times))
  }

  return {
    /** For a new castle. */
    begin() {
      now = null
      rests = 0
      seen.clear()
    },
    /** Nobody has to be told of what was done. */
    learn(what: string) {
      if ((times[what] ?? 0) < MOST_TIMES) set(what, MOST_TIMES)
      if (now === what) end()
    },
    /** What was of use in one room may be wrong in the next. */
    leave() {
      if (!now) return
      if (SHOWN_STEPS - left < READ_STEPS) {
        seen.delete(now)
        set(now, (times[now] ?? 1) - 1)
      }
      end()
    },
    /**
     * Which of those that are of use is to be shown in this step, the first ones first.
     * `mayShow` asks whether it can be seen now, as otherwise its time stands still.
     */
    step(
      useful: readonly string[],
      mayShow: (what: string) => boolean,
    ): string | null {
      rests -= 1
      if (!now) {
        const next = useful.find(
          (what) => !seen.has(what) && (times[what] ?? 0) < MOST_TIMES,
        )
        if (rests > 0 || !next || !mayShow(next)) return null
        now = next
        seen.add(next)
        left = SHOWN_STEPS
        set(next, (times[next] ?? 0) + 1)
        return now
      }
      if (!mayShow(now)) return null
      left -= 1
      const shown = now
      if (left <= 0) end()
      return shown
    },
  }
}
