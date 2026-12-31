import type { Painted } from "@/src/draw/glass/paint"
import { createPainters, keyOf } from "@/src/draw/glass/painters"
import type { RoomPlan } from "@/src/draw/glass/room"

const planOf = (seed: number): RoomPlan => ({
  grid: [["empty"]],
  screen: { column: 0, row: 0 },
  doors: [],
  seed,
  window: "bellTree",
})
const PAINTED = {} as Painted

/** Workers that paint or fail only when they are told to. */
const createStudio = () => {
  const workers: ReturnType<typeof createWorker>[] = []
  const createWorker = () => {
    const worker = {
      plan: null as RoomPlan | null,
      isEnded: false,
      onmessage: null as ((event: MessageEvent<Painted>) => void) | null,
      onerror: null as ((event: ErrorEvent) => void) | null,
      postMessage: (plan: RoomPlan) => {
        worker.plan = plan
      },
      terminate: () => {
        worker.isEnded = true
        worker.plan = null
      },
      finish: () => {
        worker.plan = null
        worker.onmessage?.({ data: PAINTED } as MessageEvent<Painted>)
      },
      fail: () => {
        worker.plan = null
        worker.onerror?.({} as ErrorEvent)
      },
    }
    return worker
  }
  const painters = createPainters(() => {
    const worker = createWorker()
    workers.push(worker)
    return worker
  })
  /** The one that paints this room now. */
  const at = (plan: RoomPlan) =>
    workers.find((worker) => worker.plan?.seed === plan.seed)
  const running = () => workers.filter(({ isEnded }) => !isEnded).length
  return { painters, at, running }
}

const [first, second, third] = [1, 2, 3].map(planOf)
const isPainted = (
  { painters }: ReturnType<typeof createStudio>,
  plan: RoomPlan,
) => painters.get(keyOf(plan)) !== undefined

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
