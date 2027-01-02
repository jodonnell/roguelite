import { createElsewhere } from "./elsewhere"
import { clamp01, smooth } from "@/src/draw/between"
import { Container, Graphics } from "pixi.js"
import {
  flip,
  PAN_ASIDE,
  panY,
  scalesIn,
} from "@/src/sim/foes/hundredwightHeft"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import { createFoe } from "@/src/sim/stepFoes"
import { mix } from "./between"
import { createFoeFigure, type FoeFigure } from "./foes/figure"
import { hundredwight } from "./foes/hundredwight"
import { RAIL } from "./furniture/plumbLine"
import { line as stroke, ring, round, spot } from "./glass/brush"
import type { Glass } from "./glass/paintPart"
import { createPart, preloadGlass } from "./glass/part"
import { HORIZON, SUNKEN } from "./glass/windows/moonLine"
import { INK } from "./look"
import { ounce } from "./ounces"
import { STAGE_WIDTH } from "./stage"

/** So long he flies up to his hook, and so long he takes to come down on it. */
const UP_STEPS = 26
const DOWN_STEPS = 66
/** From his feet to where he is held. */
const TALL = 258
/** Over the left pan, as in the window the hook is that he fell from. */
const SIDE = -1
const HOME = STAGE_WIDTH / 2 + SIDE * PAN_ASIDE
/** Where his feet are as he gets hold of it, and in the end. */
const HIGH = 370
const LOW = 700
/** Where the window stands in the weighhouse, and how much larger it is there. */
const GROWS = 1.032
const FROM_SILL = { x: STAGE_WIDTH / 2, y: 916 }
const MOON = {
  x: FROM_SILL.x + SUNKEN.x * GROWS,
  y: FROM_SILL.y + SUNKEN.y * GROWS,
}
const RISES_BY = 318
const CROWD = [-84, -30, 28, 84]

const SIZE = SUNKEN.size * GROWS
/** Its face was drawn for a moon that was so large. */
const FACE = SIZE / 122
/** It wakes up. */
const moon: Glass = [
  {
    points: round(0, 0, SIZE),
    colors: ["#ffe9a0"],
    light: 0.9,
    outer: 7,
    painted: {
      deep: "#e8a070",
      high: "#fffbe0",
      round: 46 * FACE,
      strokes: [
        ...[-38, 38].map((x) =>
          spot(round(x * FACE, -14 * FACE, 9 * FACE, 12 * FACE), "ink"),
        ),
        stroke(
          [-30, 26, -12, 40, 12, 40, 30, 26].map((value) => value * FACE),
          6 * FACE,
        ),
        ...[
          [-66, 34, 13],
          [62, 44, 10],
          [30, -72, 14],
          [-54, -58, 9],
        ]
          .map((crater) => crater.map((value) => value * FACE))
          .map(([x, y, r]) =>
            stroke(ring(x, y, r, r * 0.8, 0.2, 3.2), 3.4, { strength: 0.5 }),
          ),
      ],
    },
  },
]

/** What it has slept in, and leaves behind. From the middle of its foot. */
const PUFFS = [
  [-104, -30, 44],
  [104, -32, 46],
  [-46, -74, 58],
  [48, -78, 60],
  [0, -34, 74],
].map((puff) => puff.map((value) => value * FACE))
const cloud: Glass = PUFFS.map(([x, y, size], i) => ({
  points: round(x, y, size, size * 0.86),
  colors: i % 2 ? ["#b9a6ee"] : ["#a99ae6"],
  light: 0.85,
  inner: 4,
  outer: 6,
  painted: { deep: "#6a56b8", high: "#efe6ff", round: 18 },
}))

type MoonriseView = Readonly<{
  /** Behind the scales. */
  back: Container
  view: Container
  step: (run: Run) => void
  draw: (run: Run, alpha: number) => void
}>

const isRising = (event: Run["events"][number]) =>
  event.type === "antic" &&
  event.foe === "hundredwight" &&
  event.what === "rises"

/**
 * The end of the Hundredwight: the last blow throws him up to the hook that he fell
 * from. He is still as heavy as he was, and so, on the other end of the line, the moon
 * goes up. The little ones have his pan to themselves.
 */
export const createMoonriseView = (): MoonriseView => {
  preloadGlass([moon, cloud, ounce("wide")])
  const back = new Container()
  const view = new Container()
  let scene: {
    figure: FoeFigure
    foe: Foe
    disc: Container
    heaven: Container
    line: Graphics
    crowd: Container[]
    from: { x: number; y: number }
  } | null = null
  let age = 0

  const isElsewhere = createElsewhere()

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
      .rect(0, 0, STAGE_WIDTH, FROM_SILL.y + HORIZON * GROWS)
      .fill("#ffffff")
    const bed = createPart(cloud).view
    bed.scale.set(0.94)
    bed.position.set(MOON.x, FROM_SILL.y + HORIZON * GROWS)
    disc.mask = sky
    const heaven = new Container({ children: [sky, disc, bed] })
    back.addChild(heaven)
    const line = new Graphics()
    const crowd = CROWD.map(() => createPart(ounce("wide")).view)
    view.addChild(line, figure.view, ...crowd)
    scene = {
      figure,
      foe,
      disc,
      heaven,
      line,
      crowd,
      from: { x, y },
    }
  }

  /** Where his feet are after so many steps. */
  const placeAt = (at: number, from: { x: number; y: number }) => {
    if (at < UP_STEPS) {
      const part = clamp01(at / UP_STEPS)
      return { x: from.x, y: mix(from.y, HIGH, 1 - (1 - part) ** 2) }
    }
    const part = smooth((at - UP_STEPS) / DOWN_STEPS)
    // His hook rolls to where he isn't before the moon.
    return { x: mix(from.x, HOME, part), y: mix(HIGH, LOW, part) }
  }

  return {
    back,
    view,
    step(run) {
      // From when he gets up there is time enough to paint what comes at his end.
      if (run.events.some(isRising)) preloadGlass([moon, cloud], "next")
      if (isElsewhere(run)) clear()
      for (const event of run.events) {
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
      const { figure, foe, disc, heaven, line, crowd, from } = scene
      const now = age + alpha
      figure.draw(foe, alpha)
      const { x, y } = placeAt(now, from)
      const part = smooth((now - UP_STEPS) / DOWN_STEPS)
      disc.position.set(MOON.x, MOON.y - part * RISES_BY)
      heaven.alpha = clamp01((now - UP_STEPS) / 12)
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
        // From wherever they were, they hop over into his place.
        const own = clamp01((now - 18 - i * 8) / 22)
        const there = STAGE_WIDTH / 2 + SIDE * PAN_ASIDE + CROWD[i]
        const start = STAGE_WIDTH / 2 + flip(SIDE) * PAN_ASIDE + CROWD[i]
        const joy = own === 1 ? Math.abs(Math.sin(now / 7 + i)) * 16 : 0
        const fromY = panY(scales, flip(SIDE))
        const toY = panY(scales, SIDE)
        one.position.set(
          mix(start, there, own),
          mix(fromY, toY, own) - 19 - Math.sin(own * Math.PI) * 190 - joy,
        )
        one.alpha = clamp01(now / 14)
        one.rotation = own * Math.PI * 2 * SIDE
      })
    },
  }
}
