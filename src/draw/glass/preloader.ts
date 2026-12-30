import type { Pieces } from "./paintPart"

type Preloader<Key, Result> = Readonly<{
  /**
   * It is made some time later. If it has an `onDone`, it is to be seen now, and
   * goes before all that has none.
   */
  want: (key: Key, onDone?: (result: Result) => void) => void
  /** Works for about this many milliseconds, if there is anything to do. */
  work: (ms: number) => void
}>

type Job<Key, Result> = {
  key: Key
  pieces: Pieces<Result>
  waiting: ((result: Result) => void)[]
}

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
    work(ms) {
      const until = now() + ms
      while (jobs.length > 0 && now() < until) {
        const [{ key, pieces, waiting }] = jobs
        const { done, value } = pieces.next()
        if (!done) continue
        jobs.shift()
        made.set(key, value)
        for (const onDone of waiting) onDone(value)
      }
    },
  }
}
