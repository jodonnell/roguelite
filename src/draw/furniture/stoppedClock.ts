import { Container } from "pixi.js"
import { hourOf, HOURS, STOPPED } from "@/src/sim/furniture/stoppedClock"
import { line, ring, spot, wash } from "../glass/brush"
import { fan } from "../glass/cuts"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { GILT, MILK, PLINTH } from "../secrets/paint"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"
import { createSpring } from "../spring"

const W = STOPPED.width / 2
const H = STOPPED.height
const { face: UP } = STOPPED
const R = 50
const WOOD = ["#5c4a86", "#685694", "#524078"]
const turnOf = (hour: number) => (hour / HOURS) * Math.PI * 2 - Math.PI / 2
const wood = { ...PLINTH, high: "#e0c0ff", round: 10 }

const body: Glass = [
  {
    points: [-W + 14, -26, -W + 14, -UP + 40, W - 14, -UP + 40, W - 14, -26],
    colors: WOOD,
    isSharp: true,
    light: 0.78,
    outer: 5.5,
    inner: 2.4,
    cut: (x, y) => Math.floor((y + 400) / 52) * 3 + Math.floor((x + W) / 60),
    painted: wood,
  },
  {
    points: box(-W, -26, 2 * W, 26),
    colors: WOOD,
    isSharp: true,
    light: 0.8,
    outer: 5.5,
    inner: 2.4,
    cut: (x) => Math.floor((x + W) / 40),
    painted: wood,
  },
  {
    // Its head comes to a point, with a ball on it.
    points: [
      -W - 2,
      -UP + 52,
      -W - 2,
      -UP - 44,
      -W + 20,
      -UP - 58,
      0,
      -H,
      W - 20,
      -UP - 58,
      W + 2,
      -UP - 44,
      W + 2,
      -UP + 52,
    ],
    colors: WOOD,
    isSharp: true,
    light: 0.84,
    outer: 5.5,
    inner: 2.4,
    cut: fan(0, -UP, 10),
    painted: wood,
  },
  {
    points: box(-24, -UP + 66, 48, 104),
    colors: ["#28224e", "#302a5a"],
    isSharp: true,
    light: 0.6,
    outer: 4.4,
    inner: 1.8,
    cut: (_, y) => Math.floor((y + 400) / 54),
  },
]
const dial: Glass = [
  {
    points: ellipse(0, 0, R + 4, R + 4, 32),
    colors: ["#e8b850", "#f4cc6c"],
    light: 0.95,
    outer: 4.6,
    inner: 1.8,
    cut: fan(0, 0, HOURS),
    painted: GILT,
  },
  {
    points: ellipse(0, 0, R - 5, R - 5, 32),
    colors: ["#f4ecd8", "#fff8e8", "#e8dcc8"],
    light: 1.04,
    outer: 3.4,
    inner: 1.6,
    cut: fan(0, 0, HOURS, [16]),
    painted: {
      ...MILK,
      strokes: Array.from({ length: HOURS }, (_, i) => {
        const turn = turnOf(i + 1)
        const [x, y] = [Math.cos(turn), Math.sin(turn)]
        const from = i === HOURS - 1 ? 24 : 31
        return line([x * from, y * from, x * 40, y * 40], 4)
      }),
    },
  },
]
/** The hour that others don't have. */
const extra: Glass = [
  {
    points: ellipse(0, -R - 1, 11, 11, 18),
    colors: OPAL.slice(0, 4),
    light: 1.35,
    outer: 3.4,
    inner: 1.6,
    cut: fan(0, -R - 1, 5),
    painted: MILK,
  },
]
const hand = (long: number, wide: number): Glass => [
  {
    points: [
      -wide,
      8,
      -wide,
      -long * 0.5,
      -wide * 2,
      -long * 0.6,
      0,
      -long,
      wide * 2,
      -long * 0.6,
      wide,
      -long * 0.5,
      wide,
      8,
    ],
    colors: ["#4a3476"],
    light: 0.62,
    outer: 2.4,
  },
]
const hour = hand(29, 2.6)
const minute = hand(39, 1.8)
const pin: Glass = [
  {
    points: ellipse(0, 0, 6, 6, 12),
    colors: ["#ffd564"],
    light: 1.1,
    outer: 2.6,
    painted: { strokes: [spot(ring(0, 0, 1.6), "ink")] },
  },
]
const pendulum: Glass = [
  {
    points: limb([0, 0, 0, 58], [2.4]),
    colors: ["#e8b850"],
    light: 0.9,
    outer: 2.6,
  },
  {
    points: ellipse(0, 66, 15, 15, 20),
    colors: ["#f4cc6c", "#e8b850"],
    light: 1.05,
    outer: 3.6,
    cut: fan(0, 66, 6),
    painted: { ...GILT, strokes: [wash([-8, 72, 0, 76, 8, 72], 6, 0.5)] },
  },
]

export const stoppedClock = secretLook({
  glasses: [body, dial, extra, hour, minute, pin, pendulum],
  create(piece) {
    const front = new Container({
      children: [createPart(dial).view, createPart(extra).view],
    })
    front.y = -UP
    const shine = createHalo(extra, 26)
    shine.blendMode = "add"
    shine.y = -UP
    const [short, long] = [createPart(hour).view, createPart(minute).view]
    const middle = createPart(pin).view
    for (const one of [short, long, middle]) one.y = -UP
    const swings = createPart(pendulum).view
    swings.y = -UP + 72
    // It has stopped where it shouldn't be able to.
    swings.rotation = 0.17
    const view = new Container({
      children: [
        createPart(body).view,
        swings,
        front,
        shine,
        short,
        long,
        middle,
      ],
    })
    view.position.set(piece.x, piece.y)
    const at = createSpring(hourOf(piece) || HOURS, {
      stiffness: 0.12,
      damping: 0.72,
    })
    const nudge = createSpring(0.17, { stiffness: 0.05, damping: 0.96 })
    return {
      view,
      step() {
        const isOver = piece.state === "over"
        at.step(isOver ? HOURS : hourOf(piece))
        nudge.step(isOver ? 0 : 0.17)
      },
      told: ({ what }) => void (what === "ticks" && nudge.kick(-0.03)),
      draw({ step }, alpha) {
        const time = step + alpha
        const isOver = piece.state === "over"
        const now = at.now()
        // Its hands have had enough after that, and hang.
        const limp = isOver ? Math.min(1, piece.steps / 40) : 0
        short.rotation =
          (now / HOURS) * Math.PI * 2 * (1 - limp) + Math.PI * limp
        long.rotation = now * Math.PI * 2 * (1 - limp) + (Math.PI + 0.12) * limp
        swings.rotation = nudge.now()
        shine.tint = opalTint(time)
        const near = Math.max(0, now - HOURS + 3) / 3
        shine.alpha = isOver
          ? 0.05
          : 0.35 + near * 0.5 + 0.1 * Math.sin(time / 30)
      },
      lights: () => [
        opalLight(
          piece.x,
          piece.y - UP - R,
          piece.state === "over" ? 0.05 : 0.45,
          piece.steps,
          300,
        ),
      ],
    }
  },
})
