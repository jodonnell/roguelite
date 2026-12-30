import { type Painted, paintRoom } from "./paint"
import type { RoomPlan } from "./room"

/** Paints one room for each plan that it is sent, and sends it back. */
addEventListener("message", ({ data }: MessageEvent<RoomPlan>) => {
  const painted: Painted = paintRoom(data)
  const buffers = Object.values(painted).flatMap((value) =>
    ArrayBuffer.isView(value) ? [value.buffer as ArrayBuffer] : [],
  )
  postMessage(painted, { transfer: buffers })
})
