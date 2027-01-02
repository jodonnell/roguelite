import { openKept, writePlate } from "./kept"
import { type PaintedPlate, paintPlate } from "./paintPlate"
import type { PlateName } from "./plates"

/** The thread is named after the version of the game. */
const kept = openKept(self.name)

const send = (painted: PaintedPlate) => {
  const buffers = Object.values(painted).flatMap((value) =>
    ArrayBuffer.isView(value) ? [value.buffer as ArrayBuffer] : [],
  )
  postMessage(painted, { transfer: buffers })
}

/**
 * Paints the page whose name it is sent, if it wasn't before, and sends it back. It sends
 * null once it is ready for the next one.
 */
addEventListener("message", ({ data: name }: MessageEvent<PlateName>) => {
  const answer = async () => {
    const found = await kept.find(name)
    const painted = found ?? paintPlate(name)
    // What is sent is gone from here, so it is written down first.
    const written = found ? null : writePlate(painted)
    send(painted)
    if (written) await kept.keep(name, written)
    postMessage(null)
  }
  answer().catch((error: unknown) => {
    // Only what is thrown outside of a promise is heard where the page is waited for.
    setTimeout(() => {
      throw error
    })
  })
})
