import { type Ahead, ahead as ofAll } from "./ahead"
import { type Job, nameOf, type Result } from "./jobs"
import type { RoomPlan } from "./room"
import { createRest, type Thread } from "./thread"
import PaintWorker from "./worker?worker&inline"

type Painters = Readonly<{
  /**
   * Says what is wanted now, the most urgent first. The rest is dropped. Only so many of
   * them are `urgent`: the others are painted ahead, while nothing else is.
   */
  want: (jobs: readonly Job[], urgent?: number) => void
  /** Goes on with what is painted ahead. Called once in each frame. */
  goOn: () => void
  /** Whether it is painted, and still there to be taken. */
  has: (job: Job) => boolean
  /** Takes what is painted. It is gone then: whoever takes it keeps it. */
  take: <One extends Job>(job: One) => Result<One["kind"]> | undefined
  /** Whether it has failed so often that it isn't tried again. */
  isHopeless: (job: Job) => boolean
  /** Forgets all rooms, as those of the next castle are others. */
  forget: () => void
}>

/** One thread is left for the game, and one for the rest of the computer. */
const MOST_WORKERS = Math.max(
  2,
  Math.min(4, (navigator.hardwareConcurrency || 4) - 2),
)
/** How often something is tried if its worker fails. */
const MOST_TRIES = 2

/** What there is to say of each plan is long, so each gets a short name. */
const names = new Map<string, string>()

/** The same for plans that look the same. */
export const keyOf = (plan: RoomPlan): string => {
  const all = describe(plan)
  const name = names.get(all) ?? `room ${names.size}`
  names.set(all, name)
  return name
}

const describe = ({
  grid,
  leaves,
  ways,
  seed,
  window,
  mood,
  home,
  name,
}: RoomPlan): string =>
  [
    window,
    name,
    seed,
    mood,
    home,
    leaves.map(({ column, row, length }) => [column, row, length]),
    ways.map(({ side, box, to, isShut }) => [
      side,
      box.left,
      box.top,
      to,
      isShut,
    ]),
    ...grid.map((cells) => cells.join(" ")),
  ].join("\n")

/** Paints rooms on other threads, so that the game never waits for them. */
export const createPainters = (
  createWorker: () => Thread = () => new PaintWorker(),
  atOnce = MOST_WORKERS,
  ahead: Ahead = ofAll,
): Painters => {
  const painted = new Map<string, Result>()
  let waiting: Job[] = []
  /** What of it can wait until nothing else is painted. */
  let canWait = new Set<Job>()
  const busy = new Map<Thread, string>()
  const idle: Thread[] = []
  const rest = createRest(() => {
    for (const worker of idle.splice(0)) worker.terminate()
  })
  /** How often workers have failed at something. */
  const failures = new Map<string, number>()
  /** What is still being painted for a castle that is over isn't kept. */
  let castle = 0

  const isHopeless = (job: Job) =>
    (failures.get(nameOf(job)) ?? 0) >= MOST_TRIES

  const start = () => {
    if (waiting.length > 0) rest.begin()
    else if (busy.size === 0) rest.rest()
    ahead.wait("room", waiting.length > 0 && canWait.has(waiting[0]))
    while (waiting.length > 0) {
      if (canWait.has(waiting[0]) && !ahead.mayBegin("room")) return
      const worker = idle.pop() ?? (busy.size < atOnce ? createWorker() : null)
      if (!worker) return
      const [job] = waiting.splice(0, 1)
      const name = nameOf(job)
      const from = castle
      const end = ahead.begin("room")
      busy.set(worker, name)
      worker.onmessage = ({ data }: MessageEvent<Result>) => {
        if (from === castle) painted.set(name, data)
        busy.delete(worker)
        end()
        idle.push(worker)
        start()
      }
      worker.onerror = () => {
        // It may be broken, so another one takes its place.
        worker.terminate()
        busy.delete(worker)
        end()
        if (from === castle) {
          const count = (failures.get(name) ?? 0) + 1
          failures.set(name, count)
          if (count < MOST_TRIES) waiting.unshift(job)
        }
        start()
      }
      worker.postMessage(job)
    }
  }

  return {
    goOn: start,
    want(jobs, urgent = jobs.length) {
      canWait = new Set(jobs.slice(urgent))
      const doing = new Set(busy.values())
      const wanted = new Set(jobs.map(nameOf))
      for (const name of painted.keys()) {
        if (!wanted.has(name)) painted.delete(name)
      }
      waiting = jobs.filter((job) => {
        const name = nameOf(job)
        return !painted.has(name) && !doing.has(name) && !isHopeless(job)
      })
      start()
    },
    has: (job) => painted.has(nameOf(job)),
    isHopeless,
    take<One extends Job>(job: One) {
      const name = nameOf(job)
      const result = painted.get(name)
      painted.delete(name)
      return result as Result<One["kind"]> | undefined
    },
    forget() {
      castle += 1
      waiting = []
      painted.clear()
      failures.clear()
    },
  }
}
