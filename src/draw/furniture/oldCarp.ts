import { Container } from "pixi.js"
import { MOST_KEPT, TILL } from "@/src/sim/furniture/oldCarp"
import { mix } from "../between"
import { line, ring, spot, wash } from "../glass/brush"
import { fan } from "../glass/cuts"
import { lampEye } from "../glass/gaze"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse, limb } from "../glass/shapes"
import { GILT, MILK } from "../secrets/paint"
import { OPAL, opalTint } from "../secrets/opal"
import type { FurnitureLook } from "./figure"

const GOLD = ["#f0b860", "#f6c878", "#e4a44e", "#fbdc9c"]
const PEARL = ["#f4e6d2", "#fff2de"]
const SCALE = { deep: "#8c4470", high: "#fff4cc", round: 22, hatch: 0.1 }

/** Rows of scales, each a half before the next. */
const scales = (x: number, y: number) => {
  const row = Math.floor((y + 400) / 27)
  const aside = (row % 2) * 20
  const column = Math.floor((x + 600 + aside) / 40)
  // The edge of a scale is round.
  const inX = (((x + 600 + aside) % 40) - 20) / 20
  const isNext = (y + 400) % 27 > 27 - 11 * inX * inX
  return (row + Number(isNext)) * 97 + column
}

/** It looks to the right. Its middle is that of its body. */
const body: Glass = [
  {
    points: [
      -190, -8, -120, -58, -30, -92, 70, -88, 128, -60, 128, 56, 70, 82, -30,
      86, -120, 52, -190, 12,
    ],
    colors: GOLD,
    light: 0.96,
    outer: 6,
    inner: 2.4,
    cut: scales,
    painted: {
      ...SCALE,
      strokes: [wash([-170, 34, -40, 70, 100, 60], 26, 0.6)],
    },
  },
  {
    points: [
      92, -78, 138, -66, 186, -34, 212, 2, 206, 22, 176, 48, 128, 68, 92, 74,
      108, 30, 110, -30,
    ],
    colors: PEARL,
    light: 0.98,
    outer: 5.5,
    painted: {
      deep: "#a0607c",
      high: "#ffffff",
      round: 18,
      strokes: [
        // It has seen a great deal of money, and smiles at none of it.
        line([208, 20, 190, 26, 172, 20], 4),
        line([112, -40, 122, 0, 112, 42], 4),
        spot(ring(150, 36, 4), "ink"),
      ],
    },
  },
]
const tail: Glass = [
  {
    points: [
      14, -10, -40, -34, -104, -86, -128, -76, -104, -30, -84, 0, -106, 34,
      -126, 78, -100, 86, -40, 34, 14, 12,
    ],
    colors: ["#f0a878", "#f6bc88", "#e4986c", "#fad0a0"],
    light: 0.9,
    outer: 5.5,
    inner: 2.4,
    cut: fan(40, 0, 44),
    painted: { ...SCALE, round: 12 },
  },
]
const fin: Glass = [
  {
    points: [-10, -6, 22, -8, 14, 34, -14, 72, -44, 86, -34, 40],
    colors: ["#f6bc88", "#e4986c"],
    light: 1,
    outer: 4.6,
    inner: 2,
    cut: fan(10, -30, 30),
    painted: { ...SCALE, round: 10 },
  },
]
const crest: Glass = [
  {
    points: [-86, 12, -70, -32, -18, -50, 46, -34, 84, 0, 40, 8],
    colors: ["#e4986c", "#f0a878", "#f6bc88"],
    light: 0.86,
    outer: 5,
    inner: 2.2,
    cut: (x) => Math.floor((x + 200) / 24),
    painted: { ...SCALE, round: 10 },
  },
]
const eye = lampEye(
  {
    x: 158,
    y: -14,
    size: 15,
    color: "#ffd76a",
    high: "#fffbe0",
    inward: 1,
    dark: "#4a2450",
  },
  "tired",
)
/** They sit where a nose would be. Now and then it pushes them up, without hands. */
const glasses: Glass = [
  {
    points: limb(ring(160, -12, 29, 29, 0, Math.PI * 2), [4]),
    colors: ["#ffd564"],
    isSharp: true,
    light: 1.15,
    outer: 3,
    painted: GILT,
  },
  {
    points: limb([188, -18, 200, -24, 210, -20], [4, 3]),
    colors: ["#ffd564"],
    light: 1.1,
    outer: 3,
  },
  {
    points: limb([131, -16, 112, -26, 96, -30], [3.4]),
    colors: ["#ffd564"],
    light: 1.1,
    outer: 3,
  },
]
const whisker: Glass = [
  {
    points: limb([0, 0, 22, 14, 26, 38, 12, 56], [6, 5, 4, 2]),
    colors: ["#f6e2c4"],
    light: 0.95,
    outer: 3.4,
    painted: SCALE,
  },
]

const SHELL = TILL.width / 2
const shellOf = (way: 1 | -1): Glass => [
  {
    points: [
      -SHELL,
      0,
      -SHELL * 0.94,
      way * -26,
      -SHELL * 0.5,
      way * -46,
      0,
      way * -52,
      SHELL * 0.5,
      way * -46,
      SHELL * 0.94,
      way * -26,
      SHELL,
      0,
    ],
    colors: ["#9a86d8", "#ae9ae6", "#8a78c8", "#c0b0f0"],
    light: 0.86,
    outer: 5.5,
    inner: 2.4,
    cut: fan(0, way * 26, 26),
    painted: {
      deep: "#3c2a80",
      high: "#f4ecff",
      round: 12,
      strokes: [wash([-60, way * -6, 0, way * -8, 60, way * -6], 9, 0.6)],
    },
  },
]
const [lid, dish] = [shellOf(1), shellOf(-1)]
const slot: Glass = [
  {
    points: limb([-24, 0, 24, 0], [5]),
    colors: ["#2a1a50"],
    light: 0.5,
    outer: 2.4,
    painted: { strokes: [line([-20, 0, 20, 0], 4)] },
  },
]
/** What lies in it is seen through the crack, and lifts the lid. */
const hoard: Glass = [
  {
    points: ellipse(0, 0, SHELL * 0.78, 20, 26),
    colors: ["#ffd564", "#ffc23e", "#ffe690"],
    light: 1.3,
    outer: 3,
    inner: 1.8,
    cut: (x, y) =>
      Math.floor((x + 200) / 17) * 7 +
      Math.floor((y + 60 + Math.sin(x / 9) * 4) / 11),
    painted: GILT,
  },
]
const pearl: Glass = [
  {
    points: ellipse(0, 0, 9, 9, 16),
    colors: OPAL.slice(0, 3),
    light: 1.2,
    outer: 2.6,
    cut: fan(0, 0, 3),
    painted: MILK,
  },
]

const SIZE = 1.15

export const oldCarp: FurnitureLook = {
  glasses: [
    body,
    tail,
    fin,
    crest,
    eye,
    glasses,
    whisker,
    lid,
    dish,
    slot,
    hoard,
    pearl,
  ],
  create(piece, run) {
    const back = createPart(tail).view
    back.position.set(-184, 2)
    const side = createPart(fin).view
    side.position.set(56, 34)
    const far = createPart(fin).view
    far.position.set(24, 44)
    far.tint = 0x9a8ab0
    const top = createPart(crest).view
    top.position.set(-14, -86)
    const whiskers = [0, 1].map((i) => {
      const one = createPart(whisker).view
      one.position.set(190 - i * 26, 28 + i * 8)
      return one
    })
    const spectacles = createPart(glasses).view
    const fish = new Container({
      children: [
        far,
        back,
        top,
        createPart(body).view,
        createPart(eye).view,
        ...whiskers,
        spectacles,
        side,
      ],
    })
    const upper = new Container({
      children: [createPart(lid).view, createPart(slot).view],
    })
    upper.children[1].y = -44
    const gold = createPart(hoard).view
    const halo = createHalo(hoard, 40)
    halo.blendMode = "add"
    const lower = createPart(dish).view
    lower.y = -30
    const till = new Container({ children: [halo, gold, lower, upper] })
    till.position.set(piece.x, piece.y - 14)
    const view = new Container({ children: [fish, till] })
    const phase = piece.id * 1.7
    let facing = 1
    let near = piece.turn
    let was = piece.turn
    let open = 0
    const placeAt = (time: number, by: number) => {
      const turn = time / 210 + phase
      return {
        x: piece.x + Math.sin(turn) * 520 * (1 - by) - by * 250,
        y: piece.y - 420 + Math.sin(turn * 2) * 46 + by * 215,
      }
    }
    return {
      view,
      step(now) {
        was = near
        near += (piece.turn - near) * 0.12
        const time = now.step
        const way =
          near > 0.35
            ? 1
            : Math.sign(placeAt(time + 1, near).x - placeAt(time, near).x)
        facing += (way - facing) * 0.09
        const part = (now.hidden.lore?.deposit ?? 0) / MOST_KEPT
        const isPaying = piece.state === "paid" && piece.steps < 40
        const wanted = 0.12 + part * 0.6 + (isPaying ? 0.6 : 0)
        open += (wanted - open) * 0.14
      },
      draw({ step, hidden }, alpha) {
        const time = step + alpha
        const by = mix(was, near, alpha)
        const { x, y } = placeAt(time, by)
        fish.position.set(x, y)
        const flat =
          Math.abs(facing) < 0.14 ? 0.14 * Math.sign(facing || 1) : facing
        fish.scale.set(flat * SIZE, SIZE)
        fish.rotation = by * 0.24 * Math.sign(flat) + Math.sin(time / 47) * 0.03
        const beat = time / (12 + by * 14)
        back.scale.x = 0.86 + Math.sin(beat) * 0.2
        back.rotation = Math.sin(beat + 0.6) * 0.12
        side.rotation = Math.sin(time / 21) * 0.22
        far.rotation = Math.sin(time / 21 + 1.4) * 0.22 - 0.2
        top.skew.x = Math.sin(time / 26) * 0.07
        whiskers.forEach((one, i) => {
          one.rotation = Math.sin(time / 24 + i) * 0.16 - 0.1
        })
        // It has its own pair no more once it trusts the family.
        spectacles.visible = !hidden.lore?.hasPaid
        // They slide down while it counts.
        spectacles.y =
          piece.state === "counts" ? Math.min(9, piece.steps / 5) : 0
        upper.y = -30 - open * 16
        upper.rotation = -open * 0.2 + piece.trembles * 0.002
        gold.y = -30 - open * 6
        gold.visible = (hidden.lore?.deposit ?? 0) > 0
        gold.scale.set(1, 0.4 + open * 1.1)
        halo.position.copyFrom(gold.position)
        halo.alpha = gold.visible ? 0.35 : 0.12
        halo.tint = gold.visible ? 0xffd98a : opalTint(time)
      },
      lights: () => [
        {
          x: piece.x,
          y: piece.y - 60,
          reach: 300,
          strength: 0.3 + 0.5 * ((run.hidden.lore?.deposit ?? 0) / MOST_KEPT),
          color: [1, 0.86, 0.6] as const,
        },
      ],
    }
  },
}
