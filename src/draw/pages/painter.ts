import { type Ahead, ahead as ofAll } from "@/src/draw/glass/ahead"
import { createRest, type Thread } from "@/src/draw/glass/thread"
import type { PaintedPlate } from "./paintPlate"
import type { PlateName } from "./plates"
import PlateWorker from "./worker?worker&inline"

const WORKERS = 2

/**
 * A thread that is ready before the stage is. Asked for with the pages, it began
 * only after the first slow frames, and the title was a second later.
 */
let early: Thread | null = null
/** Which version of the game this is, for the pages that are kept: see `kept.ts`. */
let version = ""
export const startPainting = (ofGame: string) => {
  version = ofGame
  early = new PlateWorker({ name: version })
}
const createWorker = (): Thread => {
  const worker = early ?? new PlateWorker({ name: version })
  early = null
  return worker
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
    const worker = idle.pop() ?? create()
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
    worker.postMessage(name)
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
