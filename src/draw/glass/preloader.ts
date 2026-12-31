import type { Pieces } from "./paintPart"

/** When something is needed that isn't seen yet. "first" is when all waits for it. */
export type When = "later" | "soon" | "first"
const URGENCY = { later: 0, soon: 1, first: 4 }
const SEEN_URGENCY = 2

type Preloader<Key, Result> = Readonly<{
  /**
   * It is made some time later. If it has an `onDone`, it is to be seen now, and
   * goes before all that has none, but for what is wanted "first".
   */
  want: (key: Key, onDone?: (result: Result) => void, when?: When) => void
  /** Whether it is made. */
  has: (key: Key) => boolean
  /** Works for about this many milliseconds, if there is anything to do. */
  work: (ms: number) => void
}>

type Job<Key, Result> = {
  key: Key
  pieces: Pieces<Result>
  waiting: ((result: Result) => void)[]
  when: When
  /** Another thread is at it. */
  isAway: boolean
}

/** So many are with another thread at once: what is urgent mustn't wait for more. */
const MOST_AWAY = 10

/**
 * Makes things ahead of time, one after the other, in pieces that are too small
 * to be felt. Each is made once, however often it is wanted.
 */
export const createPreloader = <Key, Result>(
  make: (key: Key) => Pieces<Result>,
  now: () => number = () => performance.now(),
): Preloader<Key, Result> => {
  const made = new Map<Key, Result>()
  let jobs: Job<Key, Result>[] = []

  const urgencyOf = ({ waiting, when }: Job<Key, Result>) =>
    URGENCY[when] + (waiting.length > 0 ? SEEN_URGENCY : 0)

  return {
    want(key, onDone, when = "later") {
      const known = made.get(key)
      if (known !== undefined) return onDone?.(known)
      const job = jobs.find((other) => other.key === key) ?? {
        key,
        pieces: make(key),
        waiting: [],
        when,
        isAway: false,
      }
      if (!jobs.includes(job)) jobs.push(job)
      if (onDone) job.waiting.push(onDone)
      if (URGENCY[when] > URGENCY[job.when]) job.when = when
      // Those that are as urgent as each other keep their order.
      if (onDone || when !== "later")
        jobs.sort((a, b) => urgencyOf(b) - urgencyOf(a))
    },
    has: (key) => made.has(key),
    work(ms) {
      const until = now() + ms
      while (now() < until) {
        const away = jobs.filter(({ isAway }) => isAway).length
        const job = away < MOST_AWAY && jobs.find(({ isAway }) => !isAway)
        if (!job) return
        const { key, pieces, waiting } = job
        const { done, value } = pieces.next()
        if (!done) {
          job.isAway = !!value
          void value?.then(() => {
            job.isAway = false
          })
          continue
        }
        jobs = jobs.filter((other) => other !== job)
        made.set(key, value)
        for (const onDone of waiting) onDone(value)
      }
    },
  }
}
