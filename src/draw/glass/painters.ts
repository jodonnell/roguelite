import type { Painted } from "./paint"
import type { RoomPlan } from "./room"
import PaintWorker from "./worker?worker&inline"

type Painters = Readonly<{
  /** Says which rooms are wanted now, the most urgent first. */
  want: (plans: readonly RoomPlan[]) => void
  /** The room, if it is painted. */
  get: (key: string) => Painted | undefined
  /** Whether it has failed so often that it isn't tried again. */
  isHopeless: (key: string) => boolean
  /** Forgets all rooms, as those of the next castle are others. */
  forget: () => void
}>

/** What is used of a worker. */
type Painter = Pick<
  Worker,
  "postMessage" | "terminate" | "onmessage" | "onerror"
>

const MOST_WORKERS = 2
/** How often a room is tried if its worker fails. */
const MOST_TRIES = 2

/** The same for plans that look the same. */
export const keyOf = ({ grid, screen, seed, window, name }: RoomPlan): string =>
  [
    window,
    name,
    seed,
    `${screen.column},${screen.row}`,
    ...grid.map((cells) => cells.join(" ")),
  ].join("\n")

/** Paints rooms on other threads, so that the game never waits for them. */
export const createPainters = (
  createWorker: () => Painter = () => new PaintWorker(),
): Painters => {
  const painted = new Map<string, Painted>()
  let waiting: RoomPlan[] = []
  const busy = new Map<Painter, string>()
  const idle: Painter[] = []
  /** How often workers have failed at a room. */
  const failures = new Map<string, number>()
  /** What is still being painted for a castle that is over isn't kept. */
  let castle = 0

  const isHopeless = (key: string) => (failures.get(key) ?? 0) >= MOST_TRIES

  const start = () => {
    while (waiting.length > 0) {
      const worker =
        idle.pop() ?? (busy.size < MOST_WORKERS ? createWorker() : null)
      if (!worker) return
      const [plan] = waiting.splice(0, 1)
      const key = keyOf(plan)
      const from = castle
      busy.set(worker, key)
      worker.onmessage = ({ data }: MessageEvent<Painted>) => {
        if (from === castle) painted.set(key, data)
        busy.delete(worker)
        idle.push(worker)
        start()
      }
      worker.onerror = () => {
        // It may be broken, so another one takes its place.
        worker.terminate()
        busy.delete(worker)
        if (from === castle) {
          const count = (failures.get(key) ?? 0) + 1
          failures.set(key, count)
          if (count < MOST_TRIES) waiting.unshift(plan)
        }
        start()
      }
      worker.postMessage(plan)
    }
  }

  return {
    want(plans) {
      const doing = new Set(busy.values())
      waiting = plans.filter((plan) => {
        const key = keyOf(plan)
        return !painted.has(key) && !doing.has(key) && !isHopeless(key)
      })
      start()
    },
    get: (key) => painted.get(key),
    isHopeless,
    forget() {
      castle += 1
      waiting = []
      painted.clear()
      failures.clear()
    },
  }
}
