import { type PaintedPlate, paintPlate } from "./paintPlate"
import type { PlateName } from "./plates"

/** Paints the page whose name it is sent, and sends it back. */
addEventListener("message", ({ data }: MessageEvent<PlateName>) => {
  const painted: PaintedPlate = paintPlate(data)
  const buffers = Object.values(painted).flatMap((value) =>
    ArrayBuffer.isView(value) ? [value.buffer as ArrayBuffer] : [],
  )
  postMessage(painted, { transfer: buffers })
})
