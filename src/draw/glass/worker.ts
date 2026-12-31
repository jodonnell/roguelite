import { doJob, type Job } from "./jobs"

/** Paints what it is sent, and sends it back. */
addEventListener("message", ({ data }: MessageEvent<Job>) => {
  const result = doJob(data)
  const parts = ArrayBuffer.isView(result)
    ? [result]
    : Object.values(result ?? {})
  const buffers = parts.flatMap((value) =>
    ArrayBuffer.isView(value) ? [value.buffer as ArrayBuffer] : [],
  )
  postMessage(result, { transfer: buffers })
})
