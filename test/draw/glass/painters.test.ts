import { createAhead } from "@/src/draw/glass/ahead"
import { type Job, nameOf, type Result } from "@/src/draw/glass/jobs"
import { createPainters, keyOf } from "@/src/draw/glass/painters"
import type { RoomPlan } from "@/src/draw/glass/room"
import { RESTS_AFTER_MS } from "@/src/draw/glass/thread"

const jobFor = (seed: number): Job => {
  const plan: RoomPlan = {
    grid: [["empty"]],
    leaves: [],
    ways: [],
    seed,
    window: "bellTree",
    mood: "night",
  }
  return { kind: "frame", plan, key: keyOf(plan) }
}
const PAINTED = {} as Result

/** Two workers that paint or fail only when they are told to. */
const createStudio = () => {
  const workers: ReturnType<typeof createWorker>[] = []
  const createWorker = () => {
    const worker = {
      job: null as Job | null,
      isEnded: false,
      onmessage: null as ((event: MessageEvent<Result>) => void) | null,
      onerror: null as ((event: ErrorEvent) => void) | null,
      postMessage: (job: Job) => {
        worker.job = job
      },
      terminate: () => {
        worker.isEnded = true
        worker.job = null
      },
      finish: () => {
        worker.job = null
        worker.onmessage?.({ data: PAINTED } as MessageEvent<Result>)
      },
      fail: () => {
        worker.job = null
        worker.onerror?.({} as ErrorEvent)
      },
    }
    return worker
  }
  const painters = createPainters(
    () => {
      const worker = createWorker()
      workers.push(worker)
      return worker
    },
    2,
    createAhead(),
  )
  /** The one that paints this room now. */
  const at = (job: Job) =>
    workers.find((worker) => worker.job && nameOf(worker.job) === nameOf(job))
  const running = () => workers.filter(({ isEnded }) => !isEnded).length
  return { painters, at, running }
}

const [first, second, third] = [1, 2, 3].map(jobFor)
const isPainted = ({ painters }: ReturnType<typeof createStudio>, job: Job) =>
  painters.has(job)

test("rooms are painted one after another, the most urgent first", () => {
  const studio = createStudio()
  studio.painters.want([first, second, third])
  expect(studio.at(third)).toBeUndefined()
  studio.at(first)?.finish()
  expect(isPainted(studio, first)).toBe(true)
  studio.at(third)?.finish()
  expect(isPainted(studio, third)).toBe(true)
})

test("a room is tried once more when its worker fails", () => {
  const studio = createStudio()
  studio.painters.want([first])
  studio.at(first)?.fail()
  studio.at(first)?.finish()
  expect(isPainted(studio, first)).toBe(true)
  expect(studio.running()).toBe(1)
})

test("a room that can't be painted doesn't keep others waiting", () => {
  const studio = createStudio()
  studio.painters.want([first, second, third])
  studio.at(first)?.fail()
  studio.at(first)?.fail()
  expect(studio.at(first)).toBeUndefined()
  studio.at(third)?.finish()
  expect(isPainted(studio, third)).toBe(true)

  // Wanting it again doesn't help either.
  studio.painters.want([first])
  expect(studio.at(first)).toBeUndefined()
})

test("what fails for a castle that is over isn't tried again", () => {
  const studio = createStudio()
  studio.painters.want([first])
  const worker = studio.at(first)
  studio.painters.forget()
  worker?.fail()
  expect(studio.at(first)).toBeUndefined()
  expect(studio.running()).toBe(0)
})

test("what is taken is gone", () => {
  const { painters, at } = createStudio()
  painters.want([first])
  at(first)?.finish()
  expect(painters.take(first)).toBe(PAINTED)
  expect(painters.take(first)).toBeUndefined()
})

test("painters end once there is nothing to paint, and come back for more", () => {
  vi.useFakeTimers()
  const studio = createStudio()
  studio.painters.want([first, second])
  studio.at(first)?.finish()
  vi.advanceTimersByTime(RESTS_AFTER_MS)
  expect(studio.at(second)).toBeDefined()
  studio.at(second)?.finish()
  vi.advanceTimersByTime(RESTS_AFTER_MS)
  expect(studio.running()).toBe(0)
  studio.painters.want([first, second, third])
  studio.at(third)?.finish()
  expect(isPainted(studio, third)).toBe(true)
  vi.useRealTimers()
})

test("painters end too if what is painted is asked for in each frame", () => {
  vi.useFakeTimers()
  const studio = createStudio()
  studio.painters.want([first])
  studio.at(first)?.finish()
  for (let part = 0; part < 4; part += 1) {
    vi.advanceTimersByTime(RESTS_AFTER_MS / 3)
    studio.painters.want([first])
  }
  expect(studio.running()).toBe(0)
  vi.useRealTimers()
})

test("what isn't urgent is painted one by one, and after all else", () => {
  const studio = createStudio()
  studio.painters.want([first, second, third], 1)
  expect(studio.at(first)).toBeDefined()
  expect(studio.at(second)).toBeUndefined()
  studio.at(first)?.finish()
  studio.painters.goOn()
  expect(studio.at(second)).toBeDefined()
  expect(studio.at(third)).toBeUndefined()
  // Somebody has gone in, and now all of it is urgent.
  studio.painters.want([first, second, third])
  expect(studio.at(third)).toBeDefined()
})
