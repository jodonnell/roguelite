import type { PaintedPlate } from "./paintPlate"
import type { PlateName } from "./plates"
import PlateWorker from "./worker?worker&inline"

const WORKERS = 2

/**
 * Paints pages on other threads, in the order in which they are wanted. The
 * threads end with the last page.
 */
export const paintPlates = (
  names: readonly PlateName[],
  onDone: (name: PlateName, painted: PaintedPlate) => void,
) => {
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
    goOn(new PlateWorker())
  }
}
