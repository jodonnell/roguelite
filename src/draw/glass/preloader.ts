import type { Pieces } from "./paintPart"

type Done<Result> = (result: Result) => void

type Preloader<Key, Result> = Readonly<{
  /**
   * It is made some time later. What is seen now is called back for, and goes first:
   * `isSeen` tells whether it is, as a page is there long before it is shown. Then
   * comes what may be seen next, and at last all else. Of what is as urgent, that
   * goes first which came to be wanted last: the rest may be gone.
   */
  want: (
    key: Key,
    when?: "later" | "next" | Done<Result>,
    isSeen?: () => boolean,
  ) => void
  /** It, if it is made. */
  get: (key: Key) => Result | undefined
  /**
   * Works for about this many milliseconds, if there is anything to do, and sends
   * nothing more once so many bytes went to the graphics card.
   */
  work: (ms: number, mostSent?: number) => void
}>

type Job<Key, Result> = {
  key: Key
  pieces: Pieces<Result>
  waiting: { onDone: Done<Result>; isSeen: () => boolean }[]
  isNext: boolean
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
  /** What came to be wanted last is the first of them, but for what can wait. */
  let jobs: Job<Key, Result>[] = []

  const mostUrgent = () => {
    const here = jobs.filter(({ isAway }) => !isAway)
    if (jobs.length - here.length >= MOST_AWAY) return
    return (
      here.find(({ waiting }) => waiting.some(({ isSeen }) => isSeen())) ??
      here.find(({ isNext }) => isNext) ??
      here[0]
    )
  }

  return {
    want(key, when = "later", isSeen = () => true) {
      const onDone = typeof when === "function" ? when : null
      const known = made.get(key)
      if (known !== undefined) return onDone?.(known)
      const job = jobs.find((other) => other.key === key) ?? {
        key,
        pieces: make(key),
        waiting: [],
        isNext: false,
        isAway: false,
      }
      if (when === "later") {
        if (!jobs.includes(job)) jobs.push(job)
        return
      }
      if (onDone) job.waiting.push({ onDone, isSeen })
      else job.isNext = true
      jobs = [job, ...jobs.filter((other) => other !== job)]
    },
    get: (key) => made.get(key),
    work(ms, mostSent = Infinity) {
      const until = now() + ms
      let sent = 0
      let job = mostUrgent()
      while (job && now() < until && sent < mostSent) {
        const { done, value } = job.pieces.next()
        if (!done) {
          if (typeof value === "number") sent += value
          else if (value) {
            const away = job
            away.isAway = true
            void value.then(() => {
              away.isAway = false
            })
            job = mostUrgent()
          }
          continue
        }
        const { key, waiting } = job
        jobs = jobs.filter((other) => other.key !== key)
        made.set(key, value)
        for (const { onDone } of waiting) onDone(value)
        job = mostUrgent()
      }
    },
  }
}
