import {
  AlphaFilter,
  Container,
  Graphics,
  Rectangle,
  type Renderer,
  Sprite,
  Texture,
  type TextureSource,
} from "pixi.js"
import {
  createGlassFilter,
  createRoomSources,
  type Light,
} from "@/src/draw/glass/filter"
import { createQuality } from "@/src/draw/glass/quality"
import { areSent, sendSoon } from "@/src/draw/glass/uploads"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import { createGlow, type Glow } from "./glow"
import type { PaintedPlate } from "./paintPlate"
import type { PlateName } from "./plates"
import { createPacked } from "./packed"
import { sketchPlate } from "./sketch"
import { openStorage } from "@/src/session/storage"

export type Surface = Readonly<{
  view: Container
  /** Has the light of a page, once it is painted. */
  glow: () => Glow | null
  setPlate: (painted: PaintedPlate) => void
  /** Whether it is far from being seen: then the graphics card needn't hold it. */
  rest: (isResting: boolean) => void
  /** `shown` is how much of the page is seen. */
  draw: (seconds: number, shown: number, lights: readonly Light[]) => void
}>

/** What is seen of a page before its glass is painted. */
const NIGHT = "#14122e"
const APPEAR_SECONDS = 0.35
/** As in the rooms: no more light than this is worked out on large screens. */
const MOST_WIDTH = { full: STAGE_WIDTH * 1.2, simple: STAGE_WIDTH * 0.75 }

const quality = createQuality(openStorage())

/** A page of glass, shown in the same light as the rooms of the castle. */
export const createSurface = (name: PlateName): Surface => {
  const ground = new Graphics()
    .rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT)
    .fill(NIGHT)
  const glass = new Container()
  glass.filterArea = new Rectangle(0, 0, STAGE_WIDTH, STAGE_HEIGHT)
  glass.visible = false
  /** Stands in for the glass, if the page is seen before that is painted. */
  const sketch = new Sprite()
  const view = new Container({ children: [ground, sketch, glass] })
  /** It shows the light larger if that was worked out for fewer pixels. */
  const enlarge = new AlphaFilter({ alpha: 1 })
  enlarge.clipToViewport = false
  const filter = createGlassFilter()
  let glow: Glow | null = null
  let maps: TextureSource[] = []
  let packed: ReturnType<typeof createPacked> | null = null
  let isAway = false
  let time = 0
  let appeared = 0

  const fitScreen = ({ resolution }: Renderer) => {
    const corner = view.toGlobal({ x: 0, y: 0 })
    const scale =
      (view.toGlobal({ x: STAGE_WIDTH, y: 0 }).x - corner.x) / STAGE_WIDTH
    const chosen = quality.quality()
    const fitting = Math.min(
      resolution,
      MOST_WIDTH[chosen] / (STAGE_WIDTH * scale),
    )
    const main = filter.filters[chosen]
    main.resolution = fitting
    enlarge.resolution = fitting
    const wanted = fitting < resolution ? [main, enlarge] : [main]
    const isSame =
      glass.filters?.length === wanted.length && glass.filters[0] === main
    if (!isSame) glass.filters = wanted
    // Pixi begins a filter at a whole pixel.
    const from = (at: number) => Math.floor(at * fitting) / fitting - at
    filter.setFrame(from(corner.x), from(corner.y), scale)
  }
  view.onRender = (renderer: Renderer) => {
    if (glass.visible) fitScreen(renderer)
  }

  return {
    view,
    glow: () => glow,
    setPlate(painted) {
      glow = createGlow(painted)
      const sources = createRoomSources(painted)
      maps = Object.values(sources)
      packed = createPacked(maps)
      // It is there as soon as it may be seen.
      isAway = true
      packed.rest()
      filter.showRoom(sources)
      filter.setSun(painted.sun.x, painted.sun.y)
    },
    rest(isResting) {
      if (!packed || isResting === isAway || !areSent(maps)) return
      isAway = isResting
      if (isResting) {
        glass.visible = false
        for (const map of maps) map.unload()
        packed.rest()
        return
      }
      void packed.wake().then((isThere) => {
        if (!isThere) return
        glass.visible = true
        sendSoon(maps)
      })
    },
    draw(seconds, shown, lights) {
      time += seconds
      ground.alpha = shown
      if (!glow) {
        if (sketch.texture === Texture.EMPTY) {
          sketch.texture = sketchPlate(name)
          sketch.setSize(STAGE_WIDTH, STAGE_HEIGHT)
        }
        sketch.alpha = shown
        return
      }
      // If its pixels can't be had again, the sketch stays, and can be read.
      if (glass.visible) {
        appeared = Math.min(1, appeared + seconds / APPEAR_SECONDS)
      }
      if (glow.step(seconds)) filter.showAlight(glow)
      if (sketch.visible) {
        sketch.alpha = shown
        if (appeared >= 1) {
          sketch.visible = false
          if (sketch.texture !== Texture.EMPTY) sketch.texture.destroy(true)
          sketch.texture = Texture.EMPTY
        }
      }
      filter.setMood(time, 1, shown * appeared, 1)
      filter.setLights(lights)
    },
  }
}
