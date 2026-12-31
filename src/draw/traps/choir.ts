import { Container, Graphics } from "pixi.js"
import { BELLS, farOf, type Trap } from "@/src/sim/traps/trap"
import { bellAt, SCREAM } from "@/src/sim/traps/choir"
import { clamp01 } from "../between"
import { disc, eyes, NIGHT } from "../foes/pieces"
import { createHalo } from "../glass/halo"
import { box as rect, ellipse } from "../glass/shapes"
import type { Glass, Shape } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { INK } from "../look"
import {
  drawDanger,
  drawRope,
  redHalo,
  type TrapLook,
  warningOf,
} from "./figure"

/** Each bell has a sign, by its shape as well as by its color. */
const SIGNS: readonly ((x: number, y: number, r: number) => Shape)[] = [
  // A fish
  (x, y, r) => ({
    points: [
      x - r,
      y - r * 0.6,
      x - r * 0.45,
      y - r * 0.15,
      x + r * 0.2,
      y - r * 0.62,
      x + r,
      y,
      x + r * 0.2,
      y + r * 0.62,
      x - r * 0.45,
      y + r * 0.15,
      x - r,
      y + r * 0.6,
    ],
    colors: ["#4fd8f0", "#2fb8e0"],
    light: 1.3,
    outer: 3.4,
    cut: (px) => (px < x - r * 0.3 ? 0 : 1),
  }),
  // A leaf
  (x, y, r) => ({
    points: [
      x,
      y - r,
      x + r * 0.72,
      y - r * 0.2,
      x + r * 0.5,
      y + r * 0.6,
      x,
      y + r,
      x - r * 0.5,
      y + r * 0.6,
      x - r * 0.72,
      y - r * 0.2,
    ],
    colors: ["#7ae06a", "#56c850"],
    light: 1.25,
    outer: 3.4,
    cut: (px) => (px < x ? 0 : 1),
  }),
  // A star with four points
  (x, y, r) => ({
    points: Array.from({ length: 8 }, (_, i) => {
      const turn = (i / 8) * Math.PI * 2
      const far = i % 2 ? r * 0.38 : r
      return [x + Math.sin(turn) * far, y - Math.cos(turn) * far]
    }).flat(),
    colors: ["#fff4c0", "#ffffff"],
    isSharp: true,
    light: 1.45,
    outer: 3.4,
    cut: (px) => (px < x ? 0 : 1),
  }),
  // A key
  (x, y, r) => ({
    points: [
      x - r * 0.42,
      y - r,
      x + r * 0.42,
      y - r,
      x + r * 0.6,
      y - r * 0.55,
      x + r * 0.2,
      y - r * 0.1,
      x + r * 0.2,
      y + r * 0.3,
      x + r * 0.6,
      y + r * 0.3,
      x + r * 0.6,
      y + r * 0.62,
      x + r * 0.2,
      y + r * 0.62,
      x + r * 0.2,
      y + r,
      x - r * 0.2,
      y + r,
      x - r * 0.2,
      y - r * 0.1,
      x - r * 0.6,
      y - r * 0.55,
    ],
    colors: ["#c88aff", "#b06af4"],
    isSharp: true,
    light: 1.3,
    outer: 3.4,
    cut: (_, py) => (py < y - r * 0.1 ? 0 : 1),
  }),
]

type Mood = "asleep" | "singing" | "screaming"
/** The middle of it is 0, 0, as where it is hit. */
const bell = (sign: number, mood: Mood): Glass => [
  disc(0, -44, 10, 10, "#ffcf4a", { outer: 4.5 }),
  {
    points: [
      -15, -38, 15, -38, 25, -16, 29, 16, 42, 34, 0, 39, -42, 34, -29, 16, -25,
      -16,
    ],
    colors: ["#f0b43c", "#ffcf4a", "#e39a35"],
    light: 1.05,
    outer: 5,
    cut: (x, y) => (x < -11 ? 0 : x < 12 ? 1 : 2) + (y < 20 ? 0 : 3),
  },
  ...eyes(
    {
      at: [
        [-10, -12],
        [11, -12],
      ],
      size: mood === "screaming" ? 8 : 7,
    },
    mood === "asleep" ? "shut" : mood === "singing" ? "calm" : "angry",
  ),
  mood === "asleep"
    ? disc(1, 2, 5, 2, NIGHT, { light: 0.4, outer: 1 })
    : disc(
        1,
        4,
        mood === "singing" ? 7 : 11,
        mood === "singing" ? 8 : 9,
        NIGHT,
        {
          light: 0.4,
          outer: 2,
        },
      ),
  SIGNS[sign](0, 26, 13),
]
const bells = SIGNS.map((_, sign) => ({
  asleep: bell(sign, "asleep"),
  singing: bell(sign, "singing"),
  screaming: bell(sign, "screaming"),
}))

/** Half of the window that tells the song, and where its signs are in it. */
const PANEL = { x: 168, y: 104 }
const PLACES = [
  [-86, 40],
  [-10, -48],
  [62, 44],
  [112, -36],
] as const
const NEEDLE = [-134, -58] as const
const panel: Glass = [
  {
    points: rect(-PANEL.x, -PANEL.y, PANEL.x * 2, PANEL.y * 2),
    colors: ["#a07a34", "#8a6a2e"],
    isSharp: true,
    light: 0.75,
    outer: 6,
    cut: (x, y) =>
      Math.floor((Math.atan2(y * 1.6, x) / (Math.PI * 2) + 1) * 18),
  },
  {
    points: rect(
      -PANEL.x + 15,
      -PANEL.y + 15,
      PANEL.x * 2 - 30,
      PANEL.y * 2 - 30,
    ),
    colors: ["#2f3f8a", "#384a9a", "#2a3878", "#41459a"],
    isSharp: true,
    light: 0.72,
    outer: 4,
    cut: (x, y) =>
      Math.floor((x + y * 0.4 + 300) / 58) * 9 +
      Math.floor((y - x * 0.25 + 300) / 62),
  },
]
const plates = SIGNS.map((sign): Glass => [
  {
    points: ellipse(0, 0, 32, 32, 16),
    colors: ["#1d2352", "#232a60"],
    light: 0.7,
    outer: 4.5,
    cut: (x) => (x < 0 ? 0 : 1),
  },
  sign(0, 0, 20),
])
const needle: Glass = [
  {
    points: [-22, -20, -14, -26, 20, 14, 24, 24, 13, 19],
    colors: ["#e8f0ff", "#c0d0f0"],
    isSharp: true,
    light: 1.35,
    outer: 3.6,
    cut: (x) => (x < 0 ? 0 : 1),
  },
]

/** A thread that sags softly from place to place, as points. */
const threadThrough = (order: readonly number[]) => {
  const stops = [NEEDLE, ...order.map((sign) => PLACES[sign])]
  return stops.slice(1).map((to, i) => {
    const from = stops[i]
    const long = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1
    // It bends to one side, so that threads that cross can be told apart.
    const [ox, oy] = [-(to[1] - from[1]) / long, (to[0] - from[0]) / long]
    const bend = (i % 2 ? -1 : 1) * Math.min(26, long * 0.16)
    return Array.from({ length: 13 }, (_, n) => {
      const part = n / 12
      const off = Math.sin(part * Math.PI) * bend
      return [
        from[0] + (to[0] - from[0]) * part + ox * off,
        from[1] + (to[1] - from[1]) * part + oy * off,
      ] as const
    })
  })
}

const isRight = ({ order, count, isSpent }: Trap, sign: number) =>
  isSpent || order.slice(0, count).includes(sign)

export const choir: TrapLook = {
  glasses: [
    ...bells.flatMap((looks) => Object.values(looks)),
    panel,
    needle,
    ...plates,
  ],
  splinters: ["#ffe08a", "#ffcf4a", "#fff4c0"],
  create(trap, ceiling) {
    const danger = new Graphics()
    const ropes = new Graphics()
    const singers = bells.map((looks, i) => {
      const { x, y } = bellAt(trap, i)
      const halo = redHalo(looks.screaming)
      const gold = createHalo(looks.singing)
      gold.tint = "#ffe08a"
      const pictures = Object.entries(looks).map(([mood, glass]) => ({
        mood,
        view: createPart(glass).view,
      }))
      const view = new Container({
        children: [gold, halo, ...pictures.map((one) => one.view)],
        // It swings from where its rope holds it.
        pivot: { x: 0, y: -52 },
        x,
        y: y - 52,
      })
      return { view, halo, gold, pictures, swing: 0, was: false }
    })
    const thread = new Graphics()
    const signs = plates.map((glass, i) => {
      const view = createPart(glass).view
      view.position.set(...PLACES[i])
      return view
    })
    const pin = createPart(needle).view
    pin.position.set(...NEEDLE)
    const tops = bells.map((_, i) => {
      const { x, y } = bellAt(trap, i)
      return ceiling(x, y)
    })
    const { x, y } = farOf(trap)
    const holds = new Graphics()
    if (trap.plan.far) {
      for (const aside of [-120, 120]) {
        drawRope(holds, x + aside, ceiling(x + aside, y), y - PANEL.y)
      }
    }
    const song = new Container({
      children: [createPart(panel).view, thread, ...signs, pin],
      x,
      y,
      visible: !!trap.plan.far,
    })
    const sign = new Container({ children: [holds, song] })
    let before = 0
    return {
      view: new Container({
        children: [sign, danger, ropes, ...singers.map(({ view }) => view)],
      }),
      sign,
      draw(now, at, time) {
        const passed = Math.max(0, Math.min(3, time - before))
        before = time
        const { goal, order, count, mood } = now
        const warned = warningOf(now)
        const isSinging = now.isSpent && goal < 0 && mood !== "idle"
        ropes.clear()
        singers.forEach((one, i) => {
          const isLoud = goal === i && (warned > 0 || mood === "strike")
          const isLit = isRight(now, i)
          if (isLit && !one.was) one.swing = 1
          one.was = isLit
          if (isLoud || isSinging) one.swing = Math.max(one.swing, 0.8)
          one.swing *= 0.975 ** passed
          one.view.rotation =
            Math.sin(time / 7 + i) * 0.3 * one.swing +
            Math.sin(time / 47 + i * 2) * 0.03
          const shake = isLoud ? Math.sin(time * 2.6) * 3 * warned : 0
          const place = bellAt(now, i)
          one.view.x = place.x + shake
          one.halo.alpha = isLoud ? Math.max(warned, 0.4) : 0
          one.gold.alpha = isLit ? 0.5 + 0.2 * Math.sin(time / 12 + i) : 0
          const look = isLoud ? "screaming" : isLit ? "singing" : "asleep"
          for (const { mood: of, view } of one.pictures)
            view.visible = of === look
          drawRope(ropes, place.x, tops[i], place.y - 54)
        })
        thread.clear()
        threadThrough(order).forEach((part, i) => {
          const isDone = i < count || now.isSpent
          const points = part.flat()
          thread
            .poly(points, false)
            .stroke({ color: INK, width: 13, cap: "round" })
          thread.poly(points, false).stroke({
            color: isDone ? "#fff4c0" : "#ffb93a",
            width: isDone ? 7 : 5.5,
            cap: "round",
          })
          // Beads that run along it say where it goes.
          if (now.isSpent) return
          const run = (time / 30 - i) % (BELLS + 2)
          if (run < 0 || run > 1) return
          const [px, py] = part[Math.min(12, Math.floor(run * 12.99))]
          thread
            .circle(px, py, 9)
            .fill("#fff8e0")
            .stroke({ color: INK, width: 3 })
        })
        danger.clear()
        if (goal < 0) return
        const place = bellAt(now, goal)
        const reach = SCREAM
        const ring = Array.from({ length: 25 }, (_, i) => {
          const turn = (i / 24) * Math.PI * 2
          return [
            place.x + Math.cos(turn) * reach,
            place.y + Math.sin(turn) * reach,
          ]
        })
        if (warned > 0) {
          const panes = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [
            place.x,
            place.y,
            ...ring.slice(i * 3, i * 3 + 4).flat(),
          ])
          drawDanger(danger, panes, warned, ring.flat())
        }
        if (mood !== "strike") return
        for (const back of [0, 0.25, 0.5]) {
          const far = clamp01(at + 0.4 - back) * reach
          if (far <= 0) continue
          danger
            .circle(place.x, place.y, far)
            .stroke({ color: "#ff3a1e", width: 15 - back * 14 })
          danger
            .circle(place.x, place.y, far)
            .stroke({ color: "#ffd0a0", width: 4 })
        }
      },
    }
  },
}
