import { Container, Graphics } from "pixi.js"
import { GAP, needleAt } from "@/src/sim/traps/needle"
import { farOf, type Trap } from "@/src/sim/traps/trap"
import { along, line, round, spot, wash } from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { INK } from "../look"
import { redHalo, type TrapLook, warningOf } from "./figure"
import { clamp01, smooth } from "../between"
import { EDGE, EMBER } from "../danger/hot"

const NIGHT = "#1a0a2c"
const STEEL = "#a8c0e4"
const THREAD = "#f0c8f0"

/** It points to the right, with its middle at 0. Its eye is a real one. */
const needleGlass = (look: Look): Glass => [
  {
    points: [
      -58, 0, -52, -13, -36, -17, -16, -13, 10, -8, 40, -5, 62, 0, 40, 5, 10, 8,
      -16, 13, -36, 17, -52, 13,
    ],
    colors: [STEEL],
    light: 1.2,
    outer: 6,
    painted: {
      deep: "#4a4aa0",
      high: "#fffbe8",
      round: 9,
      strokes: [
        line([-12, 4, 14, 3, 44, 1], 3, { strength: 0.5 }),
        wash([-14, -5, 14, -4, 46, -1], 3.4, 0.9, "light"),
      ],
    },
  },
  ...lampEye(
    {
      x: -36,
      y: 0,
      size: 10,
      color: look === "angry" ? "#ff4a24" : "#ffc23a",
      high: look === "angry" ? "#ffc070" : "#fff8c0",
      inward: 1,
      dark: NIGHT,
    },
    look,
  ),
]
const needles = {
  idle: needleGlass("tired"),
  rest: needleGlass("sly"),
  windup: needleGlass("wide"),
  strike: needleGlass("angry"),
}

/** Other pins, that have stayed where they were put. */
const PINS = [
  [-30, -46, -22, "#e8a834"],
  [24, -54, 14, "#3f9a9a"],
  [42, -40, 30, "#e8a834"],
] as const
/** A cushion like a pumpkin, that has long been resigned to its work. */
const cushion: Glass = [
  ...PINS.map(([x, y, foot]) => ({
    points: [x - 2.4, y, x + 2.4, y, foot + 2, -18, foot - 2, -18],
    colors: [STEEL],
    isSharp: true,
    light: 1.1,
    outer: 3,
  })),
  {
    points: [
      -48, 14, -50, -10, -34, -28, -12, -32, 0, -27, 12, -32, 34, -28, 50, -10,
      48, 14, 30, 34, 0, 38, -30, 34,
    ],
    colors: ["#7a4a9c", "#8a56a8", "#6e4292"],
    light: 0.95,
    outer: 6,
    inner: 3,
    cut: (x, y) => (Math.abs(x) < 17 - (y * y) / 120 ? 1 : x < 0 ? 0 : 2),
    painted: {
      deep: "#2c1660",
      high: "#f0b0e8",
      round: 20,
      hatch: 0.12,
      strokes: [
        line([-30, 4, -22, 9, -13, 4], 4.4),
        line([13, 4, 22, 9, 30, 4], 4.4),
        line([-9, 21, 0, 17, 9, 21], 3.6),
        ...along([-42, -14, -20, -24, 20, -24, 42, -14], 7, (x, y) =>
          spot(round(x, y, 2.4), "light"),
        ),
      ],
    },
  },
  ...PINS.map(([x, y, , color]) => ({
    points: round(x, y, 8),
    colors: [color],
    light: 1.2,
    outer: 4,
    painted: { high: "#fff8d0", round: 6 },
  })),
]

/** The edge of the heat that goes along the thread is so soft. */
const CREEPS = 160

/** The thread, on from the needle, and behind it as the stitches that it has made. */
const drawThread = (g: Graphics, { order }: Trap, at: number, heat: number) => {
  const last = order.length / 2 - 1
  const isPast = (i: number) => i * GAP < at
  for (let i = 0; i < last; i += 1) {
    // Each second bit is on the other side of the cloth.
    if (isPast(i) && i % 3 === 2) continue
    const [x, y, toX, toY] = order.slice(i * 2, i * 2 + 4)
    // It gets hot from the needle on, until all of its way is, as its other end is far off.
    const reached = at + heat * (last * GAP - at + CREEPS)
    const near = clamp01((reached - i * GAP) / CREEPS)
    const isHot = !isPast(i) && heat > 0 && near > 0
    for (const [color, width, alpha] of [
      [INK, 11, isPast(i) ? 0.55 : 0.9],
      [THREAD, 4.4, isPast(i) ? 0.5 : 1],
      ...(isHot
        ? [[EMBER, 9, near * heat] as const, [EDGE, 4, near * heat] as const]
        : []),
    ] as const) {
      g.moveTo(x, y)
        .lineTo(toX, toY)
        .stroke({ color, width, alpha, cap: "round" })
    }
  }
}

export const needle: TrapLook = {
  glasses: [cushion, ...Object.values(needles)],
  splinters: [STEEL, THREAD, "#8a56a8"],
  create(trap) {
    const at = farOf(trap)
    const thread = new Graphics()
    const home = createPart(cushion).view
    home.position.set(at.x, at.y)
    const halo = redHalo(needles.strike)
    const looks = Object.entries(needles).map(([mood, glass]) => ({
      mood,
      view: createPart(glass).view,
    }))
    const steel = new Container({
      children: [halo, ...looks.map(({ view }) => view)],
    })
    /** Which way it points. It turns there bit by bit. */
    let turn = Math.PI / 2
    return {
      view: new Container({ children: [thread, home] }),
      front: steel,
      draw(now, far, time) {
        const warned = warningOf(now)
        const { mood } = now
        const isOut = mood !== "idle" && now.order.length >= 4
        thread.clear()
        for (const { mood: its, view } of looks) view.visible = its === mood
        halo.alpha = mood === "strike" ? 1 : warned
        const shake = Math.sin(time * 2.4) * warned * 3
        if (!isOut) {
          turn = Math.PI / 2
          steel.position.set(at.x - 4 + shake, at.y - 62)
          steel.rotation = turn
          return
        }
        drawThread(thread, now, far, mood === "strike" ? 1 : warned)
        const from = needleAt(now, far)
        const next = needleAt(now, far + 46)
        const wish = Math.atan2(next.y - from.y, next.x - from.x)
        const by = Math.atan2(Math.sin(wish - turn), Math.cos(wish - turn))
        turn += by * 0.3
        // It draws back along its thread before it goes.
        const back = smooth(warned * 1.4) * 24
        steel.position.set(
          from.x + shake - Math.cos(turn) * back,
          from.y - shake - Math.sin(turn) * back,
        )
        steel.rotation = turn
      },
    }
  },
}
