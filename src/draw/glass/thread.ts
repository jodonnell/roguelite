/**
 * Does things on another thread, one after the other. What that can't do is done
 * here: a foe that isn't painted is hard to see.
 */
export const createThread = <Task, Result>(
  start: () => Worker,
  doHere: (task: Task) => Result,
) => {
  let worker: Worker | null = start()
  const waiting: { task: Task; onDone: (result: Result) => void }[] = []
  worker.onmessage = ({ data }: MessageEvent<Result>) =>
    waiting.shift()?.onDone(data)
  worker.onerror = () => {
    worker?.terminate()
    worker = null
    for (const { task, onDone } of waiting.splice(0)) onDone(doHere(task))
  }
  return (task: Task): Promise<Result> =>
    new Promise((onDone) => {
      if (!worker) return onDone(doHere(task))
      waiting.push({ task, onDone })
      worker.postMessage(task)
    })
}
