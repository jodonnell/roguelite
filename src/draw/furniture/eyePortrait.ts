import { Container } from "pixi.js"
import { PORTRAIT, roomBefore } from "@/src/sim/furniture/eyePortrait"
import { line, spot, ring } from "../glass/brush"
import { fan } from "../glass/cuts"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { PLINTH } from "../secrets/paint"
import type { FurnitureLook } from "./figure"

const W = PORTRAIT.width / 2
const H = PORTRAIT.height
const { eyes } = PORTRAIT
const APART = 36

/** Linen, with the shadow of who is on the other side showing through. */
const linen: Glass = [
  {
    points: box(-W, -H, W * 2, H - 14),
    colors: ["#a8936c", "#b49e76", "#9c8862", "#bca880"],
    isSharp: true,
    light: 0.7,
    outer: 5.5,
    inner: 2.2,
    cut: (x, y) =>
      Math.floor((y + H) / 62) * 9 + Math.floor((x + W + (y % 124)) / 70),
    painted: {
      ...PLINTH,
      hatch: 0.2,
      strokes: [
        // Somebody's shoulders, the wrong way round
        line([-70, -34, -52, -66, -24, -78, -22, -92], 5, { strength: 0.4 }),
        line([70, -34, 52, -66, 24, -78, 22, -92], 5, { strength: 0.4 }),
        line(
          [
            -44, -100, -50, -140, -34, -178, 0, -190, 34, -178, 50, -140, 44,
            -100, 22, -80, -22, -80, -44, -100,
          ],
          5,
          { strength: 0.4 },
        ),
        line([-22, -76, 0, -66, 24, -78], 3, { strength: 0.6 }),
        spot(ring(62, -40, 5), "ink"),
        line([52, -214, 74, -214], 3, { strength: 0.7 }),
        line([52, -204, 68, -204], 3, { strength: 0.7 }),
      ],
    },
  },
]
const TIMBER = ["#7c5a42", "#8a664c", "#6e4e3a"]
const wood = (points: readonly number[]): Glass[number] => ({
  points,
  colors: TIMBER,
  isSharp: true,
  light: 0.78,
  outer: 5,
  inner: 2.2,
  cut: (x, y) => Math.floor((x + y + 600) / 74),
  painted: { ...PLINTH, round: 5 },
})
const frame: Glass = [
  wood(limb([-W, -H + 40, -W + 40, -H], [6])),
  wood(limb([W - 40, -H, W, -H + 40], [6])),
  wood(box(-W - 8, -H - 8, W * 2 + 16, 24)),
  wood(box(-W - 8, -28, W * 2 + 16, 24)),
  wood(box(-W - 8, -H + 8, 22, H - 28)),
  wood(box(W - 14, -H + 8, 22, H - 28)),
]
const hole: Glass = [
  {
    points: ellipse(0, 0, 25, 17, 24),
    colors: ["#ffdf98", "#ffecb8"],
    light: 1.35,
    outer: 5,
    inner: 1.8,
    cut: fan(0, 0, 5),
  },
]
const dark: Glass = [
  {
    points: ellipse(0, 0, 25, 17, 24),
    colors: ["#2c2050"],
    light: 0.5,
    outer: 5,
  },
]
/** Two eyes of somebody who looks back. */
const stare: Glass = [-1, 1].map((way) => ({
  points: ellipse(way * 7, 0, 5.4, 7, 14),
  colors: ["#3a2458"],
  light: 0.5,
  outer: 2,
  painted: {
    strokes: [spot(ring(way * 7 + 1.5, -2, 1.6), "light")],
  },
}))
/** The same, a moment later. */
const ouch: Glass = [-1, 1].flatMap((way) =>
  [-1, 1].map((slant) => ({
    points: limb([way * 8 - 5, slant * -6, way * 8 + 5, slant * 6], [2.2]),
    colors: ["#5a2a68"],
    light: 0.6,
    outer: 1.6,
  })),
)

export const eyePortrait: FurnitureLook = {
  glasses: [linen, frame, hole, dark, stare, ouch],
  create(piece, run) {
    const lit = [-1, 1].map((way) => {
      const shine = createHalo(hole, 30)
      shine.blendMode = "add"
      shine.tint = 0xffd890
      const view = new Container({
        children: [shine, createPart(hole).view],
      })
      view.position.set(way * APART, -eyes)
      return view
    })
    const unlit = [-1, 1].map((way) => {
      const { view } = createPart(dark)
      view.position.set(way * APART, -eyes)
      return view
    })
    const watcher = createPart(stare).view
    const dizzy = createPart(ouch).view
    const view = new Container({
      children: [
        createPart(linen).view,
        ...unlit,
        ...lit,
        watcher,
        dizzy,
        createPart(frame).view,
      ],
    })
    view.position.set(piece.x, piece.y)
    const phase = piece.id * 97
    return {
      view,
      trembling: [view],
      draw(now, alpha) {
        const time = now.step + alpha + phase
        const isLit = roomBefore(piece, now) !== undefined
        for (const one of lit) one.visible = isLit
        const isPoked = piece.state === "poked"
        // Whoever is there looks in by one hole, and then by the other.
        const turn = Math.floor(time / 210)
        const part = (time / 210) % 1
        const side = turn % 2 ? 1 : -1
        const isThere = part > 0.18 && part < 0.86
        const isShut = part > 0.5 && part < 0.53
        watcher.visible = isLit && !isPoked && isThere
        watcher.position.set(
          side * APART + Math.sin(time / 40) * 5,
          -eyes + (1 - Math.min(1, (part - 0.18) * 12)) * 9,
        )
        watcher.scale.y = isShut ? 0.15 : 1
        dizzy.visible = isLit && isPoked && piece.steps < 200
        dizzy.position.set(
          (run.hero.x < piece.x ? -1 : 1) * APART,
          -eyes + Math.max(0, piece.steps - 130) * 0.3,
        )
        dizzy.rotation = Math.sin(time / 7) * 0.2
      },
      lights: () =>
        roomBefore(piece, run) === undefined
          ? []
          : [
              {
                x: piece.x,
                y: piece.y - eyes,
                reach: 260,
                strength: 0.7,
                color: [1, 0.84, 0.55] as const,
              },
            ],
    }
  },
}
