import type { Pieces } from "./paintPart"

type Preloader<Key, Result> = Readonly<{
  /**
   * It is made some time later. If it has an `onDone`, it is to be seen now, and
   * goes before all that has none. What is needed soon goes before the rest.
   */
  want: (key: Key, onDone?: (result: Result) => void, isSoon?: boolean) => void
  /** Whether it is made. */
  has: (key: Key) => boolean
  /** Works for about this many milliseconds, if there is anything to do. */
  work: (ms: number) => void
}>

type Job<Key, Result> = {
  key: Key
  pieces: Pieces<Result>
  waiting: ((result: Result) => void)[]
  isSoon: boolean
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

  const urgencyOf = ({ waiting, isSoon }: Job<Key, Result>) =>
    waiting.length > 0 ? 2 : isSoon ? 1 : 0

  return {
    want(key, onDone, isSoon = false) {
      const known = made.get(key)
      if (known !== undefined) return onDone?.(known)
      const job = jobs.find((other) => other.key === key) ?? {
        key,
        pieces: make(key),
        waiting: [],
        isSoon: false,
        isAway: false,
      }
      if (!jobs.includes(job)) jobs.push(job)
      if (onDone) job.waiting.push(onDone)
      if (isSoon) job.isSoon = true
      // Those that are as urgent as each other keep their order.
      if (onDone || isSoon) jobs.sort((a, b) => urgencyOf(b) - urgencyOf(a))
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
