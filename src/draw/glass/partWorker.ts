import { colorGlass, type Cuts } from "./paintPart"

/** Paints each picture that it is sent, and sends it back. */
addEventListener("message", ({ data }: MessageEvent<Cuts>) => {
  const painting = colorGlass(data)
  const { normal, flash } = painting
  postMessage(painting, { transfer: [normal.buffer, flash.buffer] })
})
