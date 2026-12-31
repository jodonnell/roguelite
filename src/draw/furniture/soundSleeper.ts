import { Container } from "pixi.js"
import { LISTENS } from "@/src/sim/furniture/soundSleeper"
import { line, ring, spot, wash } from "../glass/brush"
import { fan } from "../glass/cuts"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { createHalo } from "../glass/halo"
import { opalTint } from "../secrets/opal"
import { MILK, PLINTH } from "../secrets/paint"
import { GIFTS, isAwake } from "@/src/sim/hidden/lore"
import { giftGlass } from "./gift"
import type { FurnitureLook } from "./figure"

const SKIN = { deep: "#a04c78", high: "#fff0d8", round: 12, hatch: 0.1 }

/** All that is seen of him over the quilt. The hills aren't him: he only bought them. */
export const oldFace: Glass = [
  {
    points: [
      -44, 0, -50, -22, -42, -46, -20, -60, 10, -60, 34, -46, 44, -20, 40, 0,
    ],
    colors: ["#f0b890", "#f6c49e"],
    light: 0.98,
    outer: 5,
    inner: 2,
    cut: (_, y) => (y > -12 ? 1 : 0),
    painted: {
      ...SKIN,
      strokes: [wash([-34, -10, 0, -4, 34, -10], 12, 0.5)],
    },
  },
  {
    // A mustache with a life of its own
    points: [
      -8, -22, -26, -16, -48, -20, -62, -12, -46, -2, -22, -4, -6, -12, 10, -4,
      34, -2, 48, -12, 36, -20, 14, -16,
    ],
    colors: ["#e8e4f4", "#f8f4ff"],
    light: 1.02,
    outer: 4,
    inner: 1.8,
    cut: fan(-7, -30, 22),
    painted: { ...MILK, round: 6 },
  },
  {
    points: ellipse(-8, -27, 13, 11, 18),
    colors: ["#f09a90"],
    light: 1,
    outer: 3.6,
    painted: SKIN,
  },
]
export const shutEyes: Glass = [-30, 14].map((x) => ({
  points: limb([x - 9, -36, x, -31, x + 9, -36], [2.4]),
  colors: ["#7a4470"],
  light: 0.6,
  outer: 1.4,
}))
/** One of them opens, and that is worse than two. */
const openEye: Glass = [
  {
    points: ellipse(-30, -36, 9, 9, 18),
    colors: ["#fffbe8"],
    light: 1.2,
    outer: 3.4,
    painted: { strokes: [spot(ring(-32, -35, 3.6), "ink")] },
  },
]
export const nightcap: Glass = [
  {
    points: [
      -46, -44, -30, -74, 0, -92, 40, -98, 74, -82, 92, -54, 84, -48, 66, -66,
      40, -72, 36, -46,
    ],
    colors: ["#5878c0", "#e8ecff", "#6484cc"],
    light: 0.96,
    outer: 5,
    inner: 2.2,
    cut: fan(100, 20, 34),
    painted: { ...PLINTH, high: "#f0f4ff", round: 12 },
  },
  {
    points: limb([-50, -42, -4, -54, 40, -42], [9]),
    colors: ["#f8f4ff"],
    light: 1.02,
    outer: 4.4,
    inner: 1.8,
    cut: (x) => Math.floor((x + 60) / 22),
    painted: MILK,
  },
  {
    points: ellipse(90, -44, 13, 13, 18),
    colors: ["#ffe6a0"],
    light: 1.1,
    outer: 4,
    cut: fan(90, -44, 5),
    painted: MILK,
  },
]
const cushion: Glass = [
  {
    points: [
      -170, 0, -184, -40, -166, -92, -176, -130, -120, -122, 0, -134, 118, -122,
      172, -132, 162, -88, 178, -44, 166, 0,
    ],
    colors: ["#e4dcea", "#f2ecf4", "#d6cce0"],
    light: 0.84,
    outer: 6,
    inner: 2.4,
    cut: fan(-6, -40, 13, [70]),
    painted: {
      ...MILK,
      round: 26,
      strokes: [
        wash([-120, -22, 0, -12, 130, -22], 26, 0.5),
        line([-150, -108, -120, -96], 3, { strength: 0.5 }),
        line([146, -108, 116, -96], 3, { strength: 0.5 }),
      ],
    },
  },
]
const cover: Glass = [
  {
    points: [
      -186, 12, -178, -10, -110, -24, -48, -10, 0, -16, 60, -8, 120, -24, 178,
      -8, 186, 12,
    ],
    colors: ["#d88aa4", "#8cace0", "#ecc084", "#94c8a8", "#b898e0"],
    light: 0.94,
    outer: 5.5,
    inner: 2.4,
    cut: (x) => Math.floor((x + 200) / 46),
    painted: { ...PLINTH, high: "#fff0f4", round: 8 },
  },
]
/** What he saws. Each piece is a small pane, and they pile up under the ceiling. */
const snore: Glass = [
  {
    points: [
      -15, -17, 16, -17, 16, -8, -3, 8, 16, 8, 16, 17, -16, 17, -16, 8, 3, -8,
      -15, -8,
    ],
    colors: ["#dfe6ff"],
    isSharp: true,
    light: 1.1,
    outer: 3.4,
    painted: MILK,
  },
]
const SNORES = 4
const RISE_STEPS = 240

export const soundSleeper: FurnitureLook = {
  glasses: [cushion, cover, oldFace, shutEyes, openEye, nightcap, snore],
  create(piece) {
    const shut = createPart(shutEyes).view
    const open = createPart(openEye).view
    const cap = createPart(nightcap).view
    const face = new Container({
      children: [createPart(oldFace).view, shut, open, cap],
    })
    face.position.set(-4, -18)
    const snores = Array.from({ length: SNORES }, () => createPart(snore).view)
    const quilt = createPart(cover).view
    const view = new Container({
      children: [createPart(cushion).view, face, quilt, ...snores],
    })
    view.position.set(piece.x, piece.y)
    let ease = 0
    return {
      view,
      step() {
        ease += (Number(piece.turn >= LISTENS) - ease) * 0.14
      },
      draw({ step }, alpha) {
        const time = step + alpha
        // Once he is up, there is only the hollow that he has left.
        const isGone = piece.state === "up"
        face.visible = !isGone
        quilt.y = isGone ? 6 : 0
        const breath = isGone ? 0 : Math.sin(time / 54) * (1 - ease)
        const isUp = piece.state === "turns"
        face.y = -18 - breath * 5 - ease * 8 - (isUp ? 14 : 0)
        face.scale.set(1.25, 1.25 + breath * 0.03)
        face.rotation = Math.sin(time / 108) * 0.03 - ease * 0.08
        cap.rotation = breath * 0.03
        // One eye opens by itself before he is awake.
        open.visible = ease > 0.4
        shut.visible = !isUp || ease <= 0.4
        quilt.scale.y = 1 + breath * 0.12
        snores.forEach((one, i) => {
          const age = (time / RISE_STEPS + i / SNORES) % 1
          one.position.set(
            -30 - age * 130 + Math.sin(age * 9 + i) * 20,
            -120 - age * 300,
          )
          one.scale.set(0.5 + age * 1.1)
          one.rotation = Math.sin(age * 7 + i) * 0.3
          one.alpha = isGone
            ? 0
            : Math.min(1, age * 6, (1 - age) * 3) * (1 - ease)
        })
      },
      lights: () => [
        {
          x: piece.x,
          y: piece.y - 80,
          reach: 420,
          strength: 0.5,
          color: [1, 0.86, 0.72] as const,
        },
      ],
    }
  },
}

const TIMBER = ["#6a4a78", "#785686", "#5e406c"]
const TOP = 96
const table: Glass = [
  {
    points: box(-62, -TOP + 14, 124, TOP - 28),
    colors: TIMBER,
    isSharp: true,
    light: 0.76,
    outer: 5,
    inner: 2.2,
    cut: (_, y) => Math.floor((y + TOP) / 34),
    painted: {
      ...PLINTH,
      strokes: [spot(ring(0, -56, 5), "light"), spot(ring(0, -24, 5), "light")],
    },
  },
  {
    points: box(-78, -TOP, 156, 16),
    colors: ["#8a6698", "#9874a6"],
    isSharp: true,
    light: 0.86,
    outer: 5,
    inner: 2.2,
    cut: (x) => Math.floor((x + 80) / 54),
    painted: { ...PLINTH, round: 5 },
  },
  ...[-48, 48].map((x) => ({
    points: limb([x, -16, x * 1.12, 0], [8, 5]),
    colors: TIMBER,
    light: 0.7,
    outer: 4.4,
  })),
]
const bottle: Glass = [
  {
    points: [
      -15, 0, -17, -26, -7, -38, -7, -50, 7, -50, 7, -38, 17, -26, 15, 0,
    ],
    colors: ["#d0e4f4"],
    light: 0.9,
    outer: 4,
    painted: {
      ...MILK,
      strokes: [line([-9, -12, -9, -24], 3, { paint: "light" })],
    },
  },
  {
    points: [-13, -3, -14, -20, 14, -20, 13, -3],
    colors: ["#94f0b0"],
    light: 1.2,
    outer: 0,
  },
]
const lamp: Glass = [
  {
    points: [-26, -30, -14, -62, 14, -62, 26, -30],
    colors: ["#ffd890", "#ffe4ac", "#ffcc78"],
    isSharp: true,
    light: 1.25,
    outer: 4.4,
    inner: 2,
    cut: (x) => Math.floor((x + 40) / 15),
  },
  {
    points: limb([0, -30, 0, -4], [4]),
    colors: ["#c8a060"],
    light: 0.9,
    outer: 3.4,
  },
  {
    points: ellipse(0, -4, 17, 5, 16),
    colors: ["#c8a060"],
    light: 0.9,
    outer: 3.4,
  },
]

/** Where the shapes of what he misses hang over it, as from nails. */
const HANGS = 74

export const nightstand: FurnitureLook = {
  glasses: [table, bottle, lamp, ...Object.values(giftGlass)],
  create(piece) {
    const missed = GIFTS.map((name, i) => {
      const shape = createHalo(giftGlass[name], 10)
      const thing = createPart(giftGlass[name]).view
      const view = new Container({ children: [shape, thing] })
      view.position.set((i - 1) * 104, -TOP - HANGS - 96 - (i === 1 ? 24 : 0))
      return { name, view, shape, thing }
    })
    const drops = createPart(bottle)
    drops.view.position.set(-44, -TOP)
    const light = createPart(lamp).view
    light.position.set(46, -TOP)
    const view = new Container({
      children: [
        createPart(table).view,
        drops.view,
        light,
        ...missed.map((one) => one.view),
      ],
    })
    view.position.set(piece.x, piece.y)
    return {
      view,
      draw({ step, hidden: { lore } }, alpha) {
        const time = step + alpha
        for (const { name, shape, thing, view: one } of missed) {
          const isThere = !!lore?.brought.includes(name)
          thing.visible = isThere
          shape.tint = opalTint(time)
          shape.alpha = isThere ? 0.3 : 0.34 + 0.1 * Math.sin(time / 34)
          // He has them on by now.
          one.visible = !lore || !isAwake(lore)
        }
        // Empty, it lies on its side.
        const isEmpty = piece.state === "empty"
        const part = isEmpty ? Math.min(1, piece.steps / 14) : 0
        drops.view.rotation = (-part * Math.PI) / 2
        drops.view.y = -TOP - part * 14
        drops.view.alpha = 1 - part * 0.35
      },
      lights: () => [
        {
          x: piece.x + 46,
          y: piece.y - TOP - 46,
          reach: 460,
          strength: 0.9,
          color: [1, 0.82, 0.55] as const,
        },
      ],
    }
  },
}
