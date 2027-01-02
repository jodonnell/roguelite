import { createAhead } from "@/src/draw/glass/ahead"
import type { Thread } from "@/src/draw/glass/thread"
import { createPagePainter } from "@/src/draw/pages/painter"
import type { PaintedPlate } from "@/src/draw/pages/paintPlate"
import { type PlateName, plates } from "@/src/draw/pages/plates"
import {
  AT_HAND,
  createUpcoming,
  LONGEST_HELD_MS,
  NEXT,
  type PageName,
} from "@/src/draw/pages/upcoming"

const FRAME = 16
/** A page takes about a second on a computer that isn't slow. */
const PAINTING = 1200

/** Somebody at the pages, and threads that take their time. */
const createVisit = (hasFamily: boolean, takes = PAINTING) => {
  let time = 0
  const working = new Set<() => void>()
  const painted: PlateName[] = []
  let most = 0
  const createWorker = (): Thread => {
    const worker: Thread = {
      onmessage: null,
      onerror: null,
      terminate() {},
      postMessage() {
        const until = time + takes
        const look = () => {
          if (time < until) return
          working.delete(look)
          for (const data of [{} as PaintedPlate, null]) {
            const event = { data } as MessageEvent<PaintedPlate | null>
            worker.onmessage?.call(worker as Worker, event)
          }
        }
        working.add(look)
        most = Math.max(most, working.size)
      },
    }
    return worker
  }
  const painter = createPagePainter(
    (name) => painted.push(name),
    createWorker,
    createAhead(),
  )
  const upcoming = createUpcoming(painter, hasFamily, "title", () => time)
  let current: PageName | null = "title"
  const goOn = (wanted: PageName | null) => {
    time += FRAME
    for (const look of working) look()
    const near = wanted ? [...AT_HAND, ...NEXT[wanted]] : AT_HAND
    upcoming.paint(near, wanted)
    if (!upcoming.isHeld(current, wanted)) current = wanted
  }
  return {
    painted,
    goOn,
    current: () => current,
    now: () => time,
    most: () => most,
    resetMost: () => {
      most = working.size
    },
  }
}

/** Every page that there is, with each page that leads on from it. */
const WAYS = (Object.keys(NEXT) as (keyof typeof NEXT)[]).flatMap((from) =>
  NEXT[from].map((to) => [from, to] as const),
)

test.each([true, false])(
  "nobody comes to a page that is still plain, however fast (family: %s)",
  (hasFamily) => {
    for (const [from, to] of WAYS) {
      const visit = createVisit(hasFamily)
      const names = [from === "ending run" ? null : from, to]
      for (const wanted of names) {
        visit.goOn(wanted)
        while (visit.current() !== wanted) visit.goOn(wanted)
        const isBare =
          wanted === null || wanted === "debug" || wanted === "monsters"
        const isSkipped = wanted === "opening" && hasFamily
        if (isBare || isSkipped || wanted === "title") continue
        expect(visit.painted).toContain(wanted)
      }
    }
  },
)

test("a page that is never painted is turned to all the same", () => {
  const visit = createVisit(true, Infinity)
  const from = visit.now()
  while (visit.current() !== "heirs") visit.goOn("heirs")
  expect(visit.now() - from).toBeLessThan(LONGEST_HELD_MS + 3 * FRAME)
})

test("at the title, all pages are painted in the end, one at a time", () => {
  const visit = createVisit(true)
  while (visit.painted.length < 3) visit.goOn("title")
  expect(visit.painted).toEqual(["title", "heirs", "upgrades"])
  visit.resetMost()
  for (let i = 0; i < (30 * PAINTING) / FRAME; i += 1) visit.goOn("title")
  expect(visit.most()).toBe(1)
  expect(visit.painted.toSorted()).toEqual(
    Object.keys(plates)
      .filter((name) => name !== "opening" && !/^title./.test(name))
      .toSorted(),
  )
})
