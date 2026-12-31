import { type Outlines, paintHalo } from "./paintHalo"

/** Paints each glow that it is asked for, and sends it back. */
addEventListener("message", ({ data }: MessageEvent<Outlines>) => {
  const halo = paintHalo(data)
  postMessage(halo, { transfer: [halo.pixels.buffer] })
})
