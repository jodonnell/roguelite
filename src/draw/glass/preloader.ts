import type { Ahead } from "./ahead"
import type { Pieces } from "./paintPart"

type Done<Result> = (result: Result) => void

export type Work = Readonly<{
  /** For about so many milliseconds. */
  ms: number
  /** Only for so many at what isn't seen yet. */
  unseenMs?: number
  /** Nothing more is sent once so many bytes went to the graphics card. */
  mostSent?: number
}>

type Preloader<Key, Result> = Readonly<{
  /**
   * It is made some time later. What is seen now is called back for, and goes first:
   * `isShown` tells whether it is, as a page is there long before it is shown. Then
   * comes what may be seen next, and at last all else. Of what is as urgent, that
   * goes first which came to be wanted last: the rest may be gone.
   */
  want: (
    key: Key,
    when?: "later" | "next" | Done<Result>,
    isShown?: () => boolean,
  ) => void
  /** It, if it is made. */
  get: (key: Key) => Result | undefined
  /**
   * These aren't needed after all. What was begun is still made, and what somebody waits
   * for. Gives those of them that are made, or will be.
   */
  drop: (keys: readonly Key[]) => readonly Key[]
  /** It is made again if it is wanted again. */
  forget: (key: Key) => void
  /** Works for a part of a frame, if there is anything to do. */
  work: (most: Work) => void
  /** Whether anything that is seen now isn't made yet. */
  isLacking: () => boolean
}>

type Job<Key, Result> = {
  key: Key
  pieces: Pieces<Result>
  waiting: { onDone: Done<Result>; isSeen: () => boolean }[]
  isNext: boolean
  /** Another thread is at it. */
  isAway: boolean
  /** Called once it is made, if it was begun. */
  end: (() => void) | null
}

/** So many are with another thread at once: what is urgent mustn't wait for more. */
const MOST_AWAY = 4

/**
 * Makes things ahead of time, one after the other, in pieces that are too small
 * to be felt. Each is made once, however often it is wanted. What can wait is made one by
 * one, whenever `ahead` has nothing better to do.
 */
export const createPreloader = <Key, Result>(
  make: (key: Key) => Pieces<Result>,
  now: () => number = () => performance.now(),
  ahead?: Ahead,
): Preloader<Key, Result> => {
  const made = new Map<Key, Result>()
  /** What came to be wanted last is the first of them, but for what can wait. */
  let jobs: Job<Key, Result>[] = []

  const isSeen = ({ waiting }: Job<Key, Result>) =>
    waiting.some((one) => one.isSeen())
  const mostUrgent = () => {
    const here = jobs.filter(({ isAway }) => !isAway)
    if (jobs.length - here.length >= MOST_AWAY) return
    const urgent = here.find(isSeen) ?? here.find(({ isNext }) => isNext)
    if (urgent || !ahead) return urgent ?? here[0]
    const begun = here.find(({ end }) => end)
    return begun ?? (ahead.mayBegin("picture") ? here[0] : undefined)
  }

  return {
    want(key, when = "later", isShown = () => true) {
      const onDone = typeof when === "function" ? when : null
      const known = made.get(key)
      if (known !== undefined) return onDone?.(known)
      const job = jobs.find((other) => other.key === key) ?? {
        key,
        pieces: make(key),
        waiting: [],
        isNext: false,
        isAway: false,
        end: null,
      }
      if (when === "later") {
        if (!jobs.includes(job)) jobs.push(job)
        return
      }
      if (onDone) job.waiting.push({ onDone, isSeen: isShown })
      else job.isNext = true
      jobs = [job, ...jobs.filter((other) => other !== job)]
    },
    get: (key) => made.get(key),
    drop(keys) {
      const dropped = new Set(keys)
      jobs = jobs.filter(
        ({ key, end, isNext, waiting }) =>
          !dropped.has(key) || end || isNext || waiting.length > 0,
      )
      const left = new Set(jobs.map(({ key }) => key))
      return keys.filter((key) => made.has(key) || left.has(key))
    },
    forget: (key) => made.delete(key),
    isLacking: () => jobs.some(isSeen),
    work({ ms, unseenMs = ms, mostSent = Infinity }) {
      const from = now()
      let sent = 0
      const next = () => {
        const job = mostUrgent()
        return job && { job, most: isSeen(job) ? ms : unseenMs }
      }
      let one = next()
      while (one && now() - from < one.most && sent < mostSent) {
        const { job } = one
        job.end ??= ahead?.begin("picture") ?? (() => {})
        const { done, value } = job.pieces.next()
        if (!done) {
          if (typeof value === "number") sent += value
          else if (value) {
            job.isAway = true
            void value.then(() => {
              job.isAway = false
            })
            one = next()
          }
          continue
        }
        jobs = jobs.filter((other) => other !== job)
        job.end()
        made.set(job.key, value)
        for (const { onDone } of job.waiting) onDone(value)
        one = next()
      }
    },
  }
}
