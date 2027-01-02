import { paintPlate } from "@/src/draw/pages/paintPlate"
import { type PlateName, plates } from "@/src/draw/pages/plates"
import { createSurface } from "@/src/draw/pages/surface"
import { createStage, STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/stage"
import { sendNext } from "@/src/draw/glass/uploads"

/* `scripts/dawn.mjs` opens this page, and has each title drawn as it is at first. */

/** Less than the stage: it is dark glass, and seen for two seconds. */
const SIZE = { width: 1600, height: 900 }
const QUALITY = 0.6
/** Longer than glass takes to appear, in seconds. */
const APPEARED = 1

const drawDawns = async () => {
  const { app, root } = await createStage()
  app.stop()
  const canvas = Object.assign(document.createElement("canvas"), SIZE)
  const context = canvas.getContext("2d")!
  context.imageSmoothingQuality = "high"
  const pictures: Record<string, string> = {}
  const titles = (Object.keys(plates) as PlateName[]).filter((name) =>
    name.startsWith("title"),
  )
  for (const name of titles) {
    const surface = createSurface(name)
    root.addChild(surface.view)
    surface.setPlate(paintPlate(name))
    surface.rest(false)
    for (let i = 0; i < 10; i += 1) {
      sendNext(app.renderer)
      surface.draw(APPEARED, 1, [])
      app.render()
      await new Promise(requestAnimationFrame)
    }
    surface.draw(0, 1, [])
    app.render()
    context.drawImage(
      app.canvas,
      0,
      0,
      STAGE_WIDTH,
      STAGE_HEIGHT,
      0,
      0,
      SIZE.width,
      SIZE.height,
    )
    pictures[name] = canvas.toDataURL("image/webp", QUALITY)
    surface.view.destroy({ children: true })
  }
  return pictures
}
Object.assign(globalThis, { drawDawns })
