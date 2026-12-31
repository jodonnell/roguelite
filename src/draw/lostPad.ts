import { Container, Graphics } from "pixi.js"
import type { Device } from "@/src/session/buttons"
import type { Screen } from "@/src/session/game"
import { line, ring } from "./glass/brush"
import { shards } from "./glass/cuts"
import { lampEye } from "./glass/gaze"
import type { Glass, Shape } from "./glass/paintPart"
import { createPart, preloadGlass } from "./glass/part"
import { box } from "./glass/shapes"
import { INK } from "./look"
import { createHints } from "./pages/keys"
import { CREAM, GOLD, say } from "./pages/text"
import { STAGE_HEIGHT, STAGE_WIDTH } from "./size"

/*
 * Says over everything that the gamepad is gone, as when its battery is empty: it has
 * nodded off. It wakes as soon as it is back.
 */

const WIDE = 1120
const HIGH = 400
const GILT = { deep: "#7a3040", high: "#fff0a0", round: 6 }
const PAD = { x: -346, y: 22, size: 1.32 }
const WORDS_X = 190

const card: Glass = [
  {
    points: box(-WIDE / 2, -HIGH / 2, WIDE, HIGH),
    colors: ["#c89a3c", "#b08434", "#d8aa48"],
    isSharp: true,
    light: 0.95,
    outer: 9,
    cut: (x, y) => Math.floor(x / 70) + Math.floor(y / 70) * 41 + 400,
  },
  {
    points: box(-WIDE / 2 + 20, -HIGH / 2 + 20, WIDE - 40, HIGH - 40),
    colors: ["#1f2358", "#262a66", "#1b1f4e", "#2b2560"],
    isSharp: true,
    light: 0.62,
    outer: 7,
    inner: 2,
    cut: shards(170, 3),
  },
]

const oval = (x: number, y: number, size: number) => ring(x, y, size, size)

/** Its sticks are what it looks out of. */
const socket = (x: number): Shape[] => [
  {
    points: oval(x, -14, 34),
    colors: ["#e0a83c"],
    light: 1.1,
    outer: 4,
    painted: GILT,
  },
  {
    points: oval(x, -14, 25),
    colors: ["#2a1450"],
    light: 0.6,
    outer: 3,
    painted: { deep: "#140828", high: "#5a3a90", round: 10 },
  },
]

const gem = (x: number, y: number, color: string, deep: string): Shape => ({
  points: oval(x, y, 9),
  colors: [color],
  light: 1.35,
  outer: 3,
  painted: { deep, high: "#fff8d0", round: 5 },
})

const body: Glass = [
  ...[-1, 1].map((side): Shape => ({
    points: [58, -82, 104, -78, 116, -52, 52, -56].map((at, i) =>
      i % 2 ? at : at * side,
    ),
    colors: ["#3aa6a0"],
    light: 1.05,
    outer: 5,
    painted: { deep: "#28407c", high: "#d0fff0", round: 8 },
  })),
  {
    points: [
      -92, -64, -46, -72, 0, -66, 46, -72, 92, -64, 126, -20, 140, 42, 126, 82,
      96, 82, 64, 44, 0, 36, -64, 44, -96, 82, -126, 82, -140, 42, -126, -20,
    ],
    colors: ["#7d56c4", "#8a62d0", "#7650ba"],
    light: 1.1,
    outer: 6,
    inner: 3,
    cut: (x) => (x < -78 ? 0 : x > 78 ? 2 : 1),
    painted: {
      deep: "#2c1460",
      high: "#e8c0ff",
      round: 26,
      hatch: 0.12,
      strokes: [
        line([-120, 40, -114, 62, -104, 70], 4, { strength: 0.6 }),
        line([120, 40, 114, 62, 104, 70], 4, { strength: 0.6 }),
      ],
    },
  },
  ...socket(-42),
  ...socket(42),
  // Its cross on one cheek, and its buttons on the other
  {
    points: [
      -112, -30, -100, -30, -100, -20, -90, -20, -90, -8, -100, -8, -100, 2,
      -112, 2, -112, -8, -122, -8, -122, -20, -112, -20,
    ],
    colors: ["#f0dfb8"],
    isSharp: true,
    light: 1.2,
    outer: 3.5,
    painted: { deep: "#8a5a98", high: "#fffdec", round: 5 },
  },
  gem(106, -32, "#f5d05a", "#a05a20"),
  gem(106, 4, "#9ad47a", "#206850"),
  gem(89, -14, "#7ab8f0", "#30409c"),
  gem(123, -14, "#f0a468", "#984050"),
]

/** Lids that hang low, with a crease of light at their edge. */
const asleep: Glass = [-42, 42].map((x) => ({
  points: oval(x, -14, 21),
  colors: ["#6a42a4"],
  light: 0.9,
  outer: 2.5,
  painted: {
    deep: "#2c1460",
    high: "#c8a0f0",
    round: 9,
    strokes: [
      line([x - 17, -12, x - 9, -4, x, -1, x + 9, -4, x + 17, -12], 6, {
        paint: "#ffc84a",
      }),
    ],
  },
}))
const awake: Glass = [-42, 42].flatMap((x) =>
  lampEye(
    {
      x,
      y: -14,
      size: 16,
      color: "#ffc84a",
      high: "#fff6c0",
      inward: x < 0 ? 1 : -1,
    },
    "wide",
  ),
)

const COMES = 5
/** So long it is seen that it is back. */
const AWAKE_SECONDS = 1.2
const HOP_SECONDS = 0.45

/** The breath of somebody who sleeps: three rings, each larger and paler. */
const drawBreath = (g: Graphics, time: number) => {
  g.clear()
  for (let i = 0; i < 3; i += 1) {
    const part = (time * 0.28 + i / 3) % 1
    const x = 70 + part * 74 + Math.sin(part * 7) * 8
    const alpha = Math.min(1, part * 5) * (1 - part)
    g.circle(x, -84 - part * 56, 5 + part * 11).stroke({
      color: "#c8ecff",
      width: 5,
      alpha,
    })
  }
}

type LostPad = Readonly<{
  view: Container
  draw: (isLost: boolean, screen: Screen, seconds: number) => void
}>

export const createLostPad = (device: () => Device): LostPad => {
  preloadGlass([card, body, asleep, awake], "next")
  const shade = new Graphics()
    .rect(0, 0, STAGE_WIDTH, STAGE_HEIGHT)
    .fill({ color: INK, alpha: 0.6 })
  const shut = createPart(asleep).view
  const open = createPart(awake).view
  const breath = new Graphics()
  const pad = new Container({
    ...PAD,
    children: [breath, createPart(body).view, shut, open],
  })
  const title = say("", WORDS_X, -92, { size: 60, color: GOLD, isBare: true })
  const what = say("Wake it, or plug it in again.", WORDS_X, -14, {
    size: 40,
    color: CREAM,
    isBare: true,
  })
  const hints = createHints(WORDS_X, 84, 36)
  const sign = new Container({
    x: STAGE_WIDTH / 2,
    y: STAGE_HEIGHT / 2,
    children: [createPart(card).view, pad, title, what, hints.view],
  })
  const view = new Container({
    children: [shade, sign],
    visible: false,
    eventMode: "none",
  })
  let shown = 0
  let time = 0
  /** How long it has been back. */
  let back = Infinity

  return {
    view,
    draw(isLost, screen, seconds) {
      back = isLost ? 0 : back + seconds
      // Whoever goes on with the keys needn't look at it any longer.
      const isBack = !isLost && device().kind === "pad"
      const isWanted = isLost || (isBack && back < AWAKE_SECONDS)
      const way = isWanted ? COMES : -COMES
      shown = Math.max(0, Math.min(1, shown + way * seconds))
      view.visible = shown > 0
      if (!view.visible) return
      time += seconds
      const isAsleep = isLost || !isBack
      title.text = isAsleep ? "The gamepad is gone" : "There it is!"
      what.visible = hints.view.visible = isAsleep
      title.y = isAsleep ? -92 : 0
      shut.visible = breath.visible = isAsleep
      open.visible = !isAsleep
      if (isAsleep) {
        const isInRun = screen.name === "run"
        const deed = isInRun ? "pause" : "confirm"
        hints.draw([[deed, "Go on with the keys"]], device())
        drawBreath(breath, time)
      }
      const hop = isAsleep ? 0 : Math.min(1, back / HOP_SECONDS)
      const high = Math.sin(hop * Math.PI)
      const breathes = isAsleep ? Math.sin(time * 1.76) : 0
      pad.position.set(PAD.x, PAD.y - high * 46)
      pad.rotation = isAsleep ? -0.1 + breathes * 0.012 : high * 0.08
      pad.scale.set(
        PAD.size * (1 - breathes * 0.01),
        PAD.size * (1 + breathes * 0.025 + high * 0.05),
      )
      view.alpha = shown
      sign.y = STAGE_HEIGHT / 2 - 46 * (1 - shown) ** 2
    },
  }
}
