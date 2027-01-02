import { type Ahead, ahead as ofAll } from "@/src/draw/glass/ahead"
import { createRest, type Thread } from "@/src/draw/glass/thread"
import type { PaintedPlate } from "./paintPlate"
import type { PlateName } from "./plates"
import PlateWorker from "./worker?worker&inline"

const WORKERS = 2

/** Which version of the game this is, for the pages that are kept: see `kept.ts`. */
let version = ""
const createWorker = (): Thread => new PlateWorker({ name: version })

/**
 * A thread that paints the title before there is anything to show it on: asked for with
 * all other pages, it was there half a second later. What it says meanwhile is kept.
 */
let early: Readonly<{
  title: PlateName
  worker: Thread
  said: (() => void)[]
}> | null = null
export const startPainting = (ofGame: string, title: PlateName) => {
  version = ofGame
  const worker = createWorker()
  const said: (() => void)[] = []
  worker.onmessage = (event) => {
    said.push(() => worker.onmessage?.call(worker as Worker, event))
  }
  worker.onerror = (event) => {
    said.push(() => worker.onerror?.call(worker as Worker, event))
  }
  worker.postMessage(title)
  early = { title, worker, said }
}

type PagePainter = Readonly<{
  /**
   * Says which pages are wanted, the next one first. Those that aren't `urgent` are
   * painted ahead, while nothing else is. Called once in each frame, until it tells that
   * none of them is left.
   */
  want: (names: readonly PlateName[], urgent: readonly PlateName[]) => boolean
  /** Whether it is still to come. What can't be painted never will. */
  isToCome: (name: PlateName) => boolean
}>

/** Paints pages on other threads, each once. `onDone` gets null for one that failed. */
export const createPagePainter = (
  onDone: (name: PlateName, painted: PaintedPlate | null) => void,
  create: () => Thread = createWorker,
  ahead: Ahead = ofAll,
): PagePainter => {
  const begun = new Set<PlateName>()
  const done = new Set<PlateName>()
  const idle: Thread[] = []
  let busy = 0
  const rest = createRest(() => {
    for (const worker of idle.splice(0)) worker.terminate()
  })

  const begin = (name: PlateName) => {
    rest.begin()
    const begunEarly = early?.title === name ? early : null
    if (begunEarly) early = null
    const worker = begunEarly?.worker ?? idle.pop() ?? create()
    const end = ahead.begin("page")
    begun.add(name)
    busy += 1
    const show = (painted: PaintedPlate | null) => {
      if (done.has(name)) return
      busy -= 1
      done.add(name)
      onDone(name, painted)
    }
    const finish = () => {
      end()
      if (busy === 0) rest.rest()
    }
    worker.onmessage = ({ data }: MessageEvent<PaintedPlate | null>) => {
      if (data) return show(data)
      // It has put the page away for the next visit too.
      idle.push(worker)
      finish()
    }
    // The page stays plain, but can still be read and used.
    worker.onerror = () => {
      worker.terminate()
      show(null)
      finish()
    }
    if (!begunEarly) worker.postMessage(name)
    for (const say of begunEarly?.said ?? []) say()
  }

  return {
    want(names, urgent) {
      const missing = names.filter((name) => !begun.has(name))
      ahead.wait("page", missing.length > 0)
      for (const name of missing) {
        if (busy >= WORKERS) break
        if (urgent.includes(name) || ahead.mayBegin("page")) begin(name)
      }
      return missing.length > 0
    },
    isToCome: (name) => !done.has(name),
  }
}
