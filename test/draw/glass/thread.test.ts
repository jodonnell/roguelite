import { createThread, RESTS_AFTER_MS } from "@/src/draw/glass/thread"

/** Doubles numbers on threads that answer only when they are told to. */
const createDoubler = () => {
  const createWorker = () => {
    const tasks: number[] = []
    const worker = {
      isEnded: false,
      onmessage: null as ((event: MessageEvent<number>) => void) | null,
      onerror: null as ((event: ErrorEvent) => void) | null,
      postMessage: (task: number) => void tasks.push(task),
      terminate: () => {
        worker.isEnded = true
      },
      answer: () => {
        const data = (tasks.shift() ?? NaN) * 2
        worker.onmessage?.({ data } as MessageEvent<number>)
      },
      fail: () => worker.onerror?.({} as ErrorEvent),
    }
    return worker
  }
  const threads: ReturnType<typeof createWorker>[] = []
  const start = () => {
    const worker = createWorker()
    threads.push(worker)
    return worker
  }
  const double = createThread(start, (task: number) => task * 2)
  return { double, threads, running: () => threads.filter((t) => !t.isEnded) }
}

beforeEach(() => void vi.useFakeTimers())
afterEach(() => void vi.useRealTimers())

test("a thread ends once it has nothing to do, and another does what comes later", async () => {
  const { double, running } = createDoubler()
  const first = double(1)
  running()[0].answer()
  expect(await first).toBe(2)
  vi.advanceTimersByTime(RESTS_AFTER_MS)
  expect(running()).toEqual([])
  const second = double(2)
  running()[0].answer()
  expect(await second).toBe(4)
})

test("a thread doesn't end while something is still to be done", async () => {
  const { double, running } = createDoubler()
  const all = [double(1), double(2)]
  running()[0].answer()
  vi.advanceTimersByTime(2 * RESTS_AFTER_MS)
  running()[0].answer()
  expect(await Promise.all(all)).toEqual([2, 4])
})

test("what a thread fails at is done here, and all that comes later", async () => {
  const { double, threads, running } = createDoubler()
  const first = double(1)
  running()[0].fail()
  expect(await first).toBe(2)
  expect(await double(2)).toBe(4)
  expect(threads).toHaveLength(1)
})
