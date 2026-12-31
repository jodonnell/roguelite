import { Container, Graphics } from "pixi.js"
import { flip, panY, scalesIn, sideOf } from "@/src/sim/foes/hundredwightHeft"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { mix } from "./between"
import { createFoeFigure, type FoeFigure } from "./foes/figure"
import { hundredwight } from "./foes/hundredwight"
import { RAIL } from "./furniture/greatScales"
import { line as stroke, ring, spot } from "./glass/brush"
import type { Glass } from "./glass/paintPart"
import { createPart, preloadGlass } from "./glass/part"
import { HORIZON, SUNKEN } from "./glass/windows/moonLine"
import { INK } from "./look"
import { ounce } from "./ounces"
import { STAGE_WIDTH } from "./stage"

/** So long he flies up to his hook, and so long he takes to come down on it. */
const UP_STEPS = 40
const DOWN_STEPS = 150
/** From his feet to where he is held. */
const TALL = 196
/** Where his feet are as he gets hold of it, and in the end. */
const HIGH = 370
const LOW = 700
const FROM_SILL = { x: STAGE_WIDTH / 2, y: 822 }
const RISES_BY = 250
const CROWD = [-84, -30, 28, 84]

const SIZE = SUNKEN.size
/** It wakes up. */
const moon: Glass = [
  {
    points: ring(0, 0, SIZE).slice(0, 24),
    colors: ["#ffe9a0"],
    light: 1.35,
    outer: 7,
    painted: {
      deep: "#e8a070",
      high: "#fffbe0",
      round: 46,
      strokes: [
        ...[-38, 38].map((x) => spot(ring(x, -14, 9, 12).slice(0, 24), "ink")),
        stroke([-30, 26, -12, 40, 12, 40, 30, 26], 6),
        ...[
          [-66, 34, 13],
          [62, 44, 10],
          [30, -72, 14],
          [-54, -58, 9],
        ].map(([x, y, r]) =>
          stroke(ring(x, y, r, r * 0.8, 0.2, 3.2), 3.4, { strength: 0.5 }),
        ),
      ],
    },
  },
]

type MoonriseView = Readonly<{
  /** Behind the scales. */
  back: Container
  view: Container
  step: (run: Run) => void
  draw: (run: Run, alpha: number) => void
}>

const easeInOut = (part: number) => part * part * (3 - 2 * part)
const clamp = (part: number) => Math.max(0, Math.min(1, part))

/**
 * The end of the Hundredwight: the last blow throws him up to the hook that he fell
 * from. He is still as heavy as he was, and so, on the other end of the line, the moon
 * goes up. The little ones have his pan to themselves.
 */
export const createMoonriseView = (): MoonriseView => {
  preloadGlass([moon, ounce("wide")])
  const back = new Container()
  const view = new Container()
  let scene: {
    figure: FoeFigure
    foe: Foe
    disc: Container
    line: Graphics
    crowd: Container[]
    from: { x: number; y: number }
  } | null = null
  let age = 0

  const clear = () => {
    scene?.figure.destroy()
    for (const layer of [back, view]) {
      for (const child of layer.removeChildren()) child.destroy()
    }
    scene = null
  }

  const begin = (x: number, y: number) => {
    clear()
    age = 0
    const foe = createFoe("hundredwight", 0, x, y)
    foe.attack = "home"
    const figure = createFoeFigure(hundredwight, 1)
    const disc = createPart(moon).view
    const sky = new Graphics()
      .rect(0, 0, STAGE_WIDTH, FROM_SILL.y + HORIZON + 4)
      .fill("#ffffff")
    disc.mask = sky
    back.addChild(sky, disc)
    const line = new Graphics()
    const crowd = CROWD.map(() => createPart(ounce("wide")).view)
    view.addChild(line, figure.view, ...crowd)
    scene = { figure, foe, disc, line, crowd, from: { x, y } }
  }

  /** Where his feet are after so many steps. */
  const placeAt = (at: number, from: { x: number; y: number }) => {
    if (at < UP_STEPS) {
      const part = clamp(at / UP_STEPS)
      return { x: from.x, y: mix(from.y, HIGH, 1 - (1 - part) ** 2) }
    }
    const part = easeInOut(clamp((at - UP_STEPS) / DOWN_STEPS))
    return { x: from.x, y: mix(HIGH, LOW, part) }
  }

  return {
    back,
    view,
    step(run) {
      for (const event of run.events) {
        if (event.type === "room") clear()
        const isHim = event.type === "foeFell" && event.kind === "hundredwight"
        if (isHim) begin(event.x, event.y + 95)
      }
      if (!scene || run.freeze > 0) return
      age += 1
      const { foe, figure, from } = scene
      const { x, y } = placeAt(age, from)
      Object.assign(foe, { wasX: foe.x, wasY: foe.y, x, y })
      figure.step(foe, false)
    },
    draw(run, alpha) {
      if (!scene) return
      const { figure, foe, disc, line, crowd, from } = scene
      const now = age + alpha
      figure.draw(foe, alpha)
      const { x, y } = placeAt(now, from)
      const part = easeInOut(clamp((now - UP_STEPS) / DOWN_STEPS))
      disc.position.set(
        FROM_SILL.x + SUNKEN.x,
        FROM_SILL.y + SUNKEN.y - part * RISES_BY,
      )
      disc.alpha = clamp((now - UP_STEPS) / 14)
      line.clear()
      // The hook comes to meet him, and takes him.
      const held = now < UP_STEPS ? HIGH - TALL : y - TALL
      line.moveTo(x, RAIL).lineTo(x, held - 8)
      line.stroke({ color: INK, width: 9 })
      line.moveTo(x, RAIL).lineTo(x, held - 8)
      line.stroke({ color: "#ffe9b8", width: 4 })
      line.arc(x, held + 6, 14, -Math.PI / 2, Math.PI * 0.8)
      line.stroke({ color: "#e8a838", width: 7, cap: "round" })
      const scales = scalesIn(run)
      crowd.forEach((one, i) => {
        one.visible = !!scales
        if (!scales) return
        const side = sideOf(from.x)
        // From wherever they were, they hop over into his place.
        const own = clamp((now - 50 - i * 11) / 26)
        const there = STAGE_WIDTH / 2 + side * 270 + CROWD[i]
        const start = STAGE_WIDTH / 2 + flip(side) * 270 + CROWD[i]
        const joy = own === 1 ? Math.abs(Math.sin(now / 7 + i)) * 16 : 0
        const fromY = panY(scales, flip(side))
        const toY = panY(scales, side)
        one.position.set(
          mix(start, there, own),
          mix(fromY, toY, own) - 19 - Math.sin(own * Math.PI) * 190 - joy,
        )
        one.alpha = clamp(now / 14)
        one.rotation = own * Math.PI * 2 * side
      })
    },
  }
}
