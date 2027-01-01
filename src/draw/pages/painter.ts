import type { PaintedPlate } from "./paintPlate"
import type { PlateName } from "./plates"
import PlateWorker from "./worker?worker&inline"

const WORKERS = 2

/**
 * A thread that is ready before the stage is. Asked for with the pages, it began
 * only after the first slow frames, and the title was a second later.
 */
let early: Worker | null = null
export const startPainting = () => {
  early = new PlateWorker()
}

/**
 * Paints pages on other threads, in the order in which they are wanted. The first ones are
 * painted at once, and the others when `goOn` is called. The threads end with the last page.
 */
export const paintPlates = (
  { first, later }: Readonly<Record<"first" | "later", readonly PlateName[]>>,
  onDone: (name: PlateName, painted: PaintedPlate) => void,
) => {
  const begin = (names: readonly PlateName[]) => {
    const waiting = [...names]
    const goOn = (worker: Worker) => {
      const name = waiting.shift()
      if (!name) return worker.terminate()
      worker.onmessage = ({ data }: MessageEvent<PaintedPlate>) => {
        onDone(name, data)
        goOn(worker)
      }
      // The page stays plain, but can still be read and used.
      worker.onerror = () => goOn(worker)
      worker.postMessage(name)
    }
    for (let i = 0; i < Math.min(WORKERS, names.length); i += 1) {
      goOn(early ?? new PlateWorker())
      early = null
    }
  }
  begin(first)
  let hasGoneOn = false
  return {
    goOn() {
      if (hasGoneOn) return
      hasGoneOn = true
      begin(later)
    },
  }
}
