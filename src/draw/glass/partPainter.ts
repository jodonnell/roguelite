import type { Cuts, Painting } from "./paintPart"
import PartWorker from "./partWorker?worker&inline"
import { paintCuts } from "./window"

/**
 * Paints pictures that are cut on another thread, one after the other. What that
 * can't do is painted here: a foe that isn't painted is hard to see.
 */
export const createPartPainter = () => {
  let worker: Worker | null = new PartWorker()
  const waiting: { cuts: Cuts; onDone: (painting: Painting) => void }[] = []
  worker.onmessage = ({ data }: MessageEvent<Painting>) =>
    waiting.shift()?.onDone(data)
  worker.onerror = () => {
    worker?.terminate()
    worker = null
    for (const { cuts, onDone } of waiting.splice(0)) onDone(paintCuts(cuts))
  }
  return (cuts: Cuts): Promise<Painting> =>
    new Promise((onDone) => {
      if (!worker) return onDone(paintCuts(cuts))
      waiting.push({ cuts, onDone })
      worker.postMessage(cuts)
    })
}
