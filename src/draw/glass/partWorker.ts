import type { Cuts } from "./paintPart"
import { paintCuts } from "./window"

/** Paints each picture that it is sent, and sends it back. */
addEventListener("message", ({ data }: MessageEvent<Cuts>) => {
  const painting = paintCuts(data)
  const { normal, flash } = painting
  postMessage(painting, { transfer: [normal.buffer, flash.buffer] })
})
