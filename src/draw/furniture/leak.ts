import { Container } from "pixi.js"
import {
  DROP_EVERY,
  FALLS,
  PAIL,
  PAIL_FULL,
  SHOWS_AFTER,
} from "@/src/sim/furniture/leak"
import { CELL } from "@/src/sim/grid"
import { clamp01, mix, smooth } from "../between"
import { line, ring, wash } from "../glass/brush"
import { lampEye } from "../glass/gaze"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse, limb } from "../glass/shapes"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"
import { GILT, MILK, STEEL, TIMBER } from "../secrets/paint"

/** It is drawn smaller than it is, and then as large as what is hit. */
const SIZE = 1.3
const TALL = PAIL.height / SIZE

/** A stain that has been there for years, with a pipe's elbow that is the cause of it. */
const elbow: Glass = [
  {
    points: [-62, 0, -44, 9, -20, 15, 4, 12, 26, 17, 48, 7, 60, 0],
    colors: ["#3f6f78", "#4c8088", "#376070"],
    light: 0.72,
    outer: 3,
    inner: 1.8,
    cut: (x, y) => Math.floor((x + y + 90) / 34),
    painted: { deep: "#142a4c", high: "#90d8d0", round: 10 },
  },
  {
    points: limb([-30, 0, -28, 14, -12, 20, 0, 21], [9, 9, 8, 7]),
    colors: ["#d0885c", "#b86f4c"],
    light: 0.98,
    outer: 4.4,
    inner: 2,
    cut: (x) => (x < -20 ? 0 : 1),
    painted: { ...GILT, deep: "#5c2448" },
  },
  {
    points: [-3, 9, 11, 9, 13, 34, -5, 34],
    colors: ["#e0a068"],
    light: 1,
    outer: 4.4,
    painted: { ...GILT, deep: "#5c2448" },
  },
]
const drop: Glass = [
  {
    points: [0, -15, 6, -3, 7, 5, 0, 12, -7, 5, -6, -3],
    colors: [OPAL[4], OPAL[0]],
    light: 1.4,
    outer: 2.8,
    inner: 1.2,
    cut: (x) => (x < 0 ? 0 : 1),
    painted: MILK,
  },
]
const puddle: Glass = [
  {
    points: [-58, 0, -40, -6, -14, -5, 8, -8, 36, -5, 60, 0, 30, 5, -34, 5],
    colors: [OPAL[4], OPAL[2], OPAL[0]],
    light: 1.12,
    outer: 3,
    inner: 1.6,
    cut: (x) => Math.floor((x + 70) / 30),
    painted: MILK,
  },
]
const ripple: Glass = [
  {
    points: ellipse(0, 0, 30, 6, 24),
    colors: ["#d8fff4"],
    light: 1.2,
    outer: 0,
    painted: { strokes: [line(ring(0, 0, 27, 5), 2, { paint: "light" })] },
  },
]
/** One of its staves is of glass: somebody was curious how much was in it. */
const back: Glass = [
  {
    points: [-17, -TALL + 5, 17, -TALL + 5, 13, -4, -13, -4],
    colors: ["#1e2c5c"],
    isSharp: true,
    light: 0.7,
    outer: 0,
    painted: { deep: "#0c1238", high: "#5878b8", round: 10 },
  },
]
const water: Glass = [
  {
    points: [-15, -TALL + 9, 0, -TALL + 6, 15, -TALL + 9, 12, 0, -12, 0],
    colors: [OPAL[4], OPAL[0], OPAL[2]],
    light: 1.36,
    outer: 0,
    inner: 1.6,
    cut: (x, y) => Math.floor((y + x * 0.4 + 80) / 17),
    painted: MILK,
  },
]
const stave = (from: number, to: number, color: string) => ({
  points: [from, -TALL, to, -TALL, to * 0.78, 0, from * 0.78, 0],
  colors: [color],
  isSharp: true,
  light: 0.98,
  outer: 4,
  painted: {
    ...TIMBER,
    strokes: [
      line(
        [mix(from, to, 0.5), -TALL + 8, mix(from, to, 0.45) * 0.84, -8],
        1.8,
        {
          strength: 0.5,
        },
      ),
    ],
  },
})
const hoop = (y: number, half: number): Glass[number] => ({
  points: [-half, y - 4, half, y - 4, half - 1, y + 4, -half + 1, y + 4],
  colors: ["#a8b4e4", "#8c98d0"],
  isSharp: true,
  light: 1,
  outer: 3.4,
  cut: (x) => (x < 4 ? 0 : 1),
  painted: { ...STEEL, round: 4 },
})
const wood: Glass = [
  stave(-33, -16, "#b8785a"),
  stave(16, 33, "#a8644e"),
  hoop(-TALL + 13, 33),
  hoop(-13, 28),
  ...[-1, 1].map((way) => ({
    points: ellipse(way * 33, -TALL + 2, 5, 5, 12),
    colors: ["#ffd564"],
    light: 1,
    outer: 3,
    painted: GILT,
  })),
]
const handle: Glass = [
  {
    points: limb([-31, 0, -24, 22, 0, 31, 24, 22, 31, 0], [2.6, 2.8, 4, 2.8]),
    colors: ["#a8b4e4"],
    light: 0.95,
    outer: 3,
    painted: STEEL,
  },
]

/** Around the middle of its foot. He was a prince, and prefers this. */
const frog: Glass = [
  ...[-1, 1].map((way) => ({
    points: [
      way * 10,
      0,
      way * 30,
      1,
      way * 33,
      -10,
      way * 25,
      -21,
      way * 12,
      -14,
    ],
    colors: ["#5cb86a"],
    light: 1,
    outer: 4,
    painted: { deep: "#14505c", high: "#e4ff98", round: 8 },
  })),
  {
    points: [
      -19, 0, -24, -16, -21, -34, -9, -42, 9, -42, 21, -34, 24, -16, 19, 0,
    ],
    colors: ["#7ad070", "#d8f0a0", "#6cc46a"],
    light: 1.08,
    outer: 4.6,
    inner: 2,
    cut: (x, y) => (Math.hypot(x, (y + 6) * 0.9) < 14 ? 1 : x < 0 ? 0 : 2),
    painted: {
      deep: "#14505c",
      high: "#f0ffa8",
      round: 12,
      strokes: [
        line([-15, -23, -7, -19, 0, -20, 7, -19, 15, -23], 2.6, {
          width: [1.6, 2.6, 1.6],
        }),
        wash([-16, -8, -10, -2], 6, 0.35),
      ],
    },
  },
  ...[-1, 1].flatMap((way): Glass => [
    {
      points: ellipse(way * 12, -41, 9.5, 9.5, 16),
      colors: ["#6cc46a"],
      light: 1,
      outer: 4,
      painted: { deep: "#14505c", high: "#e4ff98", round: 6 },
    },
    ...lampEye(
      {
        x: way * 12,
        y: -41,
        size: 6,
        color: "#ffcf5c",
        high: "#fff6c4",
        inward: way < 0 ? 1 : -1,
      },
      "calm",
    ),
  ]),
  {
    points: [-9, -47, -11, -61, -4, -55, 0, -64, 4, -55, 11, -61, 9, -47],
    colors: ["#ffd564"],
    isSharp: true,
    light: 1.14,
    outer: 3.4,
    painted: GILT,
  },
]

/** How high he is over the pail as he shows it: up, and up once more out of thin air. */
const RISES = 19
const HOP = 104
const leapAt = (time: number) => {
  const first = Math.sin((clamp01(time / RISES) * Math.PI) / 2) * HOP
  if (time < RISES) return first
  const more = time - RISES
  if (more < RISES)
    return first + Math.sin(((more / RISES) * Math.PI) / 2) * HOP
  return 2 * HOP - (more - RISES) ** 2 * 0.42
}

export const leak = secretLook({
  glasses: [elbow, drop, puddle, ripple],
  create(piece) {
    const high = piece.length * CELL
    const pipe = createPart(elbow).view
    pipe.y = -high
    const falling = createPart(drop).view
    const lies = createPart(puddle).view
    const rings = [0, 1].map(() => createPart(ripple).view)
    const halo = createHalo(drop, 26)
    halo.blendMode = "add"
    falling.addChildAt(halo, 0)
    const view = new Container({ children: [pipe, lies, ...rings, falling] })
    view.position.set(piece.x, piece.y)
    let since = 99
    let isCaught = false
    return {
      view,
      trembling: [],
      told({ what }) {
        since = 0
        isCaught = what !== "plips"
      },
      step() {
        since += 1
      },
      draw({ step }, alpha) {
        const time = step + alpha
        const isFull = piece.state === "full"
        // It grows at the end of the pipe, trembles, and lets go.
        const at = piece.steps + alpha - (DROP_EVERY - FALLS)
        const falls = clamp01(at / FALLS) ** 2
        const from = -high + 44
        const to = piece.spin > 0 ? -PAIL.height - 2 : -6
        const grows = clamp01((at + 24) / 22)
        falling.visible = !isFull && grows > 0
        falling.y = mix(from, to, falls)
        falling.scale.set(
          grows * (1.3 - falls * 0.12),
          grows * (1.3 + falls * 0.3),
        )
        halo.tint = opalTint(time)
        halo.alpha = 0.5
        rings.forEach((one, i) => {
          const part = clamp01((since + alpha - i * 9) / 30)
          one.visible = !isCaught && part > 0 && part < 1
          one.scale.set(0.3 + part * 1.7)
          one.alpha = (1 - part) * 0.7
        })
        lies.scale.x = 1 + Math.sin(time / 60) * 0.02
      },
      lights: () => [opalLight(piece.x, piece.y - 40, 0.6, piece.steps, 340)],
    }
  },
})

export const pail = secretLook({
  glasses: [back, water, wood, handle, frog],
  create(piece) {
    const inside = createPart(water).view
    inside.y = -4
    const halo = createHalo(water, 34)
    halo.blendMode = "add"
    halo.y = -4
    const bail = createPart(handle).view
    bail.y = -TALL + 2
    const prince = createPart(frog).view
    const body = new Container({
      children: [
        createPart(back).view,
        halo,
        inside,
        createPart(wood).view,
        bail,
      ],
    })
    const view = new Container({ children: [prince, body] })
    view.scale.set(SIZE)
    let level = 0
    let bump = 0
    let swing = 0
    let speed = 0
    let shown = -1
    return {
      view,
      trembling: [bail],
      told({ what }) {
        if (what === "clanks") bump = 1
        if (what === "splashes") bump = 0.6
      },
      step({ rooms, at }) {
        const from = rooms[at].pieces.find(({ kind }) => kind === "leak")
        const part = (from?.spin ?? 0) / PAIL_FULL
        level += (part - level) * 0.12
        bump *= 0.9
        speed = (speed - swing * 0.06 - (piece.x - piece.wasX) * 0.006) * 0.93
        swing += speed
        shown = from?.state === "full" ? from.steps : -1
      },
      draw({ step }, alpha) {
        const time = step + alpha
        view.position.set(mix(piece.wasX, piece.x, alpha), piece.y)
        body.rotation =
          (piece.x - piece.wasX) * 0.012 + Math.sin(time * 0.9) * bump * 0.06
        bail.rotation = swing
        bail.scale.y = 1
        inside.scale.y = Math.max(0.001, level)
        inside.skew.x = Math.sin(time / 9) * 0.04
        halo.scale.y = level
        halo.tint = opalTint(time)
        halo.alpha = level * 0.5
        prince.visible = shown >= 0
        if (shown < 0) return
        const seen = shown + alpha
        const leaps = seen - SHOWS_AFTER
        const sits = smooth(seen / 22)
        // He falls back into it, and stays there with his eyes over the rim.
        const up = leaps > 0 ? Math.max(-14, leapAt(leaps)) : 0
        const isBack = leaps > 2 * RISES && up <= 0
        const croaks =
          leaps < 0 || isBack ? Math.max(0, Math.sin(time / 7)) ** 6 : 0
        const flies = leaps > 0 && !isBack
        prince.y = -TALL + 40 * (1 - sits) - up + (isBack ? -up - 14 + 26 : 0)
        prince.scale.set(
          (isBack ? 0.78 : 1) + croaks * 0.08 - (flies ? 0.06 : 0),
          1 - croaks * 0.06 + (flies ? 0.12 : 0),
        )
      },
      lights: () => [
        opalLight(
          piece.x,
          piece.y - 40,
          0.42 + level * 0.5,
          piece.steps,
          280 + level * 120,
        ),
      ],
    }
  },
})
