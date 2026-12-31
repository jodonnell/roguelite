import { Application, Assets, Container, Graphics } from "pixi.js"
import fontUrl from "@/assets/fonts/Grenze-SemiBold.woff2"
import { STAGE_HEIGHT, STAGE_WIDTH } from "./size"

export { STAGE_HEIGHT, STAGE_WIDTH }

export const FONT = "Grenze"

export type Stage = Readonly<{
  app: Application
  /** Everything goes in here, in the stage's own size. */
  root: Container
}>

export const createStage = async (): Promise<Stage> => {
  const app = new Application()
  await app.init({
    preference: "webgl",
    background: "#120e24",
    resizeTo: window,
    antialias: true,
    resolution: window.devicePixelRatio,
    autoDensity: true,
  })
  document.body.appendChild(app.canvas)
  // Named here, as the name of the built file has a hash in it.
  await Assets.load({ src: fontUrl, data: { family: FONT } })

  const root = new Container()
  const edge = new Graphics()
    .rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT)
    .fill("white")
  root.addChild(edge)
  root.mask = edge
  app.stage.addChild(root)

  const fit = () => {
    const { width, height } = app.screen
    const scale = Math.min(width / STAGE_WIDTH, height / STAGE_HEIGHT)
    root.scale.set(scale)
    root.position.set(
      (width - STAGE_WIDTH * scale) / 2,
      (height - STAGE_HEIGHT * scale) / 2,
    )
  }
  // Zoomed, or on another screen, the picture gets as many pixels as fit there. A
  // browser may tell of that late, so it is looked at in each frame.
  app.ticker.add(() => {
    const { devicePixelRatio, innerWidth, innerHeight } = window
    if (app.renderer.resolution === devicePixelRatio) return
    app.renderer.resize(innerWidth, innerHeight, devicePixelRatio)
  })
  app.renderer.on("resize", fit)
  fit()
  return { app, root }
}
