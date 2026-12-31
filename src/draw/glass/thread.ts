/** What is used of a worker. */
export type Thread = Pick<
  Worker,
  "postMessage" | "terminate" | "onmessage" | "onerror"
>

/**
 * A thread that has had nothing to do for so long is ended. It would keep the memory
 * that it worked with, some 100 MB, and a new one is there within a few frames.
 */
export const RESTS_AFTER_MS = 4000

/** Calls `end` once nothing was begun for a while. It may hear of its rest often. */
export const createRest = (end: () => void) => {
  let timer: ReturnType<typeof setTimeout> | undefined
  return {
    begin() {
      clearTimeout(timer)
      timer = undefined
    },
    rest() {
      timer ??= setTimeout(end, RESTS_AFTER_MS)
    },
  }
}

/**
 * Does things on another thread, one after the other. What that can't do is done
 * here: a foe that isn't painted is hard to see.
 */
export const createThread = <Task, Result>(
  start: () => Thread,
  doHere: (task: Task) => Result,
) => {
  let worker: Thread | null = null
  let isBroken = false
  const waiting: { task: Task; onDone: (result: Result) => void }[] = []
  const end = () => {
    worker?.terminate()
    worker = null
  }
  const idle = createRest(end)

  const startWorker = () => {
    const started = start()
    started.onmessage = ({ data }: MessageEvent<Result>) => {
      waiting.shift()?.onDone(data)
      if (waiting.length === 0) idle.rest()
    }
    started.onerror = () => {
      end()
      isBroken = true
      for (const { task, onDone } of waiting.splice(0)) onDone(doHere(task))
    }
    return started
  }

  return (task: Task): Promise<Result> =>
    new Promise((onDone) => {
      if (isBroken) return onDone(doHere(task))
      idle.begin()
      waiting.push({ task, onDone })
      worker ??= startWorker()
      worker.postMessage(task)
    })
}
