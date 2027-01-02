import {
  Application,
  Assets,
  Container,
  Graphics,
  type WebGLRenderer,
} from "pixi.js"
import fontUrl from "@/assets/fonts/Grenze-SemiBold.woff2"
import { leaveOutEmpty } from "./emptyShapes"
import { quality } from "./glass/quality"
import { STAGE_HEIGHT, STAGE_WIDTH } from "./size"
import { writeAnew } from "./words"

export { STAGE_HEIGHT, STAGE_WIDTH }

export const FONT = "Grenze"

/**
 * The game begins without its font if that takes longer than this, or never comes. It is
 * seen as soon as it is there.
 */
const LONGEST_FONT_MS = 2000

export type Stage = Readonly<{
  app: Application
  /** Everything goes in here, in the stage's own size. */
  root: Container
}>

/** What is around the picture, and behind it. */
const AROUND = "#120e24"

/** `onCard` is called once there is a graphics card to draw with. */
export const createStage = async (onCard = () => {}): Promise<Stage> => {
  // Named here, as the name of the built file has a hash in it.
  const loading = Assets.load({ src: fontUrl, data: { family: FONT } })
  const written = loading.then(writeAnew, reportError)
  const late = new Promise((resolve) => setTimeout(resolve, LONGEST_FONT_MS))
  const app = new Application()
  await app.init({
    preference: "webgl",
    background: AROUND,
    resizeTo: window,
    antialias: true,
    resolution: quality.resolution(innerWidth, devicePixelRatio),
    autoDensity: true,
  })
  // There is none of it where a browser has no WebGL.
  const { geometry } = app.renderer as Partial<WebGLRenderer>
  if (geometry) leaveOutEmpty(geometry)
  document.body.appendChild(app.canvas)
  onCard()
  await Promise.race([written, late])

  const root = new Container()
  // Two bars hide what is beside the picture. A mask would be painted over all of it,
  // twice in each frame, which a weak graphics card feels.
  const bars = new Graphics()
  app.stage.addChild(root, bars)

  const fit = () => {
    const { width, height } = app.screen
    const scale = Math.min(width / STAGE_WIDTH, height / STAGE_HEIGHT)
    const x = (width - STAGE_WIDTH * scale) / 2
    const y = (height - STAGE_HEIGHT * scale) / 2
    root.scale.set(scale)
    root.position.set(x, y)
    bars.clear()
    if (x > 0) bars.rect(0, 0, x, height).rect(width - x, 0, x, height)
    if (y > 0) bars.rect(0, 0, width, y).rect(0, height - y, width, y)
    if (x > 0 || y > 0) bars.fill(AROUND)
  }
  // Zoomed, or on another screen, the picture gets as many pixels as fit there. A
  // browser may tell of that late, so it is looked at in each frame. If frames are late,
  // there are fewer of them, and the browser shows them larger.
  app.ticker.add(() => {
    const wanted = quality.resolution(innerWidth, devicePixelRatio)
    if (app.renderer.resolution === wanted) return
    app.renderer.resize(innerWidth, innerHeight, wanted)
  })
  app.renderer.on("resize", fit)
  fit()
  return { app, root }
}
