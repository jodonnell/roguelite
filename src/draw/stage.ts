import { Application, Assets, Container, Graphics } from "pixi.js"
import letterUrl from "@/assets/fonts/Grenze-SemiBold.woff2"
import fontUrl from "@/assets/fonts/OpenSans-Medium.ttf"

/** The size that everything is drawn for. The window shows it larger or smaller. */
export const STAGE_WIDTH = 1920
export const STAGE_HEIGHT = 1080

export const FONT = "OpenSans Medium"
/** For what bursts out of a fight, such as numbers. */
export const LETTERS = "Grenze"

export type Stage = Readonly<{
  app: Application
  /** Everything goes in here, in the stage's own size. */
  root: Container
}>

export const createStage = async (): Promise<Stage> => {
  const app = new Application()
  await app.init({
    background: "#14121c",
    resizeTo: window,
    antialias: true,
    resolution: window.devicePixelRatio,
    autoDensity: true,
  })
  document.body.appendChild(app.canvas)
  // Named here, as the name of the built file has a hash in it.
  await Assets.load({ src: fontUrl, data: { family: FONT } })
  await Assets.load({ src: letterUrl, data: { family: LETTERS } })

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
  app.renderer.on("resize", fit)
  fit()
  return { app, root }
}
