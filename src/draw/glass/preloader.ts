import type { Pieces } from "./paintPart"

type Preloader<Key, Result> = Readonly<{
  /**
   * It is made some time later. If it has an `onDone`, it is to be seen now, and
   * goes before all that has none.
   */
  want: (key: Key, onDone?: (result: Result) => void) => void
  /**
   * Works for about this many milliseconds, if there is anything to do, and sends
   * no more than so many pictures to the graphics card.
   */
  work: (ms: number, mostSent?: number) => void
}>

type Job<Key, Result> = {
  key: Key
  pieces: Pieces<Result>
  waiting: ((result: Result) => void)[]
  /** Another thread is at it. */
  isAway: boolean
}

/** So many are with another thread at once: what is urgent mustn't wait for more. */
const MOST_AWAY = 4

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

  const isUrgent = ({ waiting }: Job<Key, Result>) => waiting.length > 0

  return {
    want(key, onDone) {
      const known = made.get(key)
      if (known !== undefined) return onDone?.(known)
      const job = jobs.find((other) => other.key === key) ?? {
        key,
        pieces: make(key),
        waiting: [],
        isAway: false,
      }
      if (!jobs.includes(job)) jobs.push(job)
      if (!onDone) return
      job.waiting.push(onDone)
      // Those that are urgent keep their order, and so do the others.
      jobs = [
        ...jobs.filter(isUrgent),
        ...jobs.filter((other) => !isUrgent(other)),
      ]
    },
    work(ms, mostSent = Infinity) {
      const until = now() + ms
      let sent = 0
      while (now() < until && sent < mostSent) {
        const away = jobs.filter(({ isAway }) => isAway).length
        const job = away < MOST_AWAY && jobs.find(({ isAway }) => !isAway)
        if (!job) return
        const { key, pieces, waiting } = job
        const { done, value } = pieces.next()
        if (!done) {
          if (value === "sent") sent += 1
          else if (value) {
            job.isAway = true
            void value.then(() => {
              job.isAway = false
            })
          }
          continue
        }
        jobs = jobs.filter((other) => other !== job)
        made.set(key, value)
        for (const onDone of waiting) onDone(value)
      }
    },
  }
}
