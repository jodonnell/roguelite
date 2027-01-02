import { Container, Graphics } from "pixi.js"
import { postsOf } from "@/src/sim/furniture/washLine"
import { CELL } from "@/src/sim/grid"
import { between, line, round, spot, wash } from "../glass/brush"
import { ICE } from "../glass/edges"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { soften } from "../glass/shapes"
import { INK } from "../look"
import { createSpring } from "../spring"
import type { FurnitureLook } from "./figure"

const linen = (strokes: Parameters<typeof wash>[0][] = []) => ({
  deep: "#5a48b0",
  high: "#fffbe8",
  round: 12,
  strokes: [
    ...between([-30, 10, -34, 96], [30, 10, 34, 96], 4, (points) =>
      line(points, 2.6, { strength: 0.45 }),
    ),
    ...strokes.map((points) => wash(points, 9, 0.35)),
  ],
})
/** A sheet, with a patch where somebody lay too near to the lamp. */
const sheet: Glass = [
  {
    points: soften([
      -44, 0, 0, 5, 44, 0, 47, 50, 44, 104, 20, 98, -2, 106, -24, 98, -46, 103,
      -48, 50,
    ]), // prettier-ignore
    colors: ["#cfc4e8", "#fff0c8"],
    light: 0.72,
    cut: (x, y) => (Math.abs(x - 14) < 13 && Math.abs(y - 66) < 13 ? 1 : 0),
    outer: 5,
    inner: 3,
    painted: linen([[-44, 96, 44, 96]]),
  },
]
/** Long underwear. It waves. */
const longJohns: Glass = [
  {
    points: [
      -24, 0, 24, 0, 30, 8, 44, 40, 34, 46, 22, 26, 21, 62, 24, 108, 8, 109, 1,
      70, -7, 109, -23, 108, -21, 62, -22, 26, -34, 46, -44, 40, -30, 8,
    ], // prettier-ignore
    colors: ["#e8a858"],
    light: 0.75,
    outer: 5,
    painted: {
      deep: "#7a3a90",
      high: "#fff0c0",
      round: 9,
      strokes: [
        line([0, 4, 0, 62], 3),
        ...[14, 30, 46].map((y) => spot(round(6, y, 2.6), "ink")),
      ],
    },
  },
]
/** Hers. It has hung there for as long as he has run. */
const dress: Glass = [
  {
    points: soften([
      -16, 0, -8, 9, 8, 9, 16, 0, 19, 16, 13, 36, 30, 74, 44, 110, 20, 117, 0,
      112, -20, 117, -44, 110, -30, 74, -13, 36, -19, 16,
    ]), // prettier-ignore
    colors: ["#f4e6d2", "#8ad8c8"],
    light: 0.85,
    cut: (_, y) => (y > 32 && y < 41 ? 1 : 0),
    outer: 5,
    inner: 3,
    painted: {
      deep: "#6a50b8",
      high: "#fffdf0",
      round: 12,
      strokes: [
        ...between([-8, 42, -32, 108], [8, 42, 32, 108], 4, (points) =>
          line(points, 2.6, { strength: 0.5 }),
        ),
      ],
    },
  },
]
const socks: Glass = [-26, 24].map((x, i) => ({
  points: soften([
    x - 10, 0, x + 10, 0, x + 10, 42, x + 26, 54, x + 20, 66, x - 4, 64, x - 11,
    48,
  ]), // prettier-ignore
  colors: [i ? "#ffb02e" : "#9a6ae0", "#fff0cc"],
  light: 0.8,
  cut: (_, y) => Math.floor(y / 11) % 2,
  outer: 5,
  inner: 2.6,
  painted: { deep: "#4a2c90", high: "#fff6d0", round: 7 },
}))
const WASH = [
  [sheet, longJohns, socks],
  [longJohns, dress, sheet],
  [socks, sheet, longJohns],
]

const POST = 15
const post = (high: number): Glass => [
  {
    points: [-POST + 4, 0, POST - 4, 0, POST, high, -POST, high],
    colors: ["#c88a4a"],
    light: 0.95,
    outer: 6,
    painted: {
      deep: "#5a2878",
      high: "#ffe6a8",
      round: 12,
      strokes: [line([-2, 20, -4, high / 2, -2, high - 8], 3)],
    },
  },
  // What the line is wound about: whoever strikes it lets the line go.
  {
    points: round(0, 40, 21),
    colors: ["#ffcf5a", "#e8943a"],
    light: 1.3,
    cut: (x, y) => (Math.hypot(x, y - 40) < 9 ? 1 : 0),
    outer: 5.5,
    inner: 3.5,
    painted: { deep: "#9a4a2c", high: "#fff6c0", round: 8 },
  },
]
const posts: Record<number, Glass> = {}
const postIn = (high: number) => (posts[high] ??= post(high))

/** A line of washing between two posts, which goes slack once one is struck. */
export const washLine: FurnitureLook = {
  glasses: [sheet, longJohns, dress, socks],
  create(piece, run) {
    const { homeX, homeY, length, id } = piece
    const stands = postsOf(piece, run.rooms[run.at].grid)
    const near = stands.map(({ x, top, bottom }) => {
      const glass = postIn(bottom - top + 14)
      const halo = createHalo(glass)
      // Not the cream of the hero, nor the violet of a foe.
      halo.tint = "#e08a2c"
      const one = new Container({ children: [halo, createPart(glass).view] })
      one.position.set(x, top - 14)
      return { one, halo }
    })
    const rope = new Graphics()
    const clothes = WASH[Math.floor(homeX / CELL / 7) % WASH.length].map(
      (glass) => createPart(glass).view,
    )
    const half = (length * CELL) / 2
    const sag = createSpring(0, { stiffness: 0.09, damping: 0.86 })
    let time = 0
    let was = 0
    let spins = 0
    const downAt = (part: number, by: number) => by * (1 - (part * 2 - 1) ** 2)
    return {
      view: new Container({
        children: [...clothes, rope, ...near.map(({ one }) => one)],
      }),
      trembling: near.map(({ one }) => one),
      told(event) {
        if (event.what === "slack") spins = 40
      },
      step(now) {
        time += 1
        was = sag.now()
        spins = Math.max(0, spins - 1)
        const { pieces, foes } = now.rooms[now.at]
        const state = pieces.find((other) => other.id === id)?.state
        const him = foes.find(({ flight }) => flight?.on === id)
        // Before it throws him he bends it down as far as it goes.
        const isBent = him?.attack === "spring" && him.mood === "windup"
        sag.step(state === "slack" ? 190 : isBent ? 66 : him ? 20 : 6)
      },
      draw(now, alpha) {
        const by = was + (sag.now() - was) * alpha
        const age = time + alpha
        rope.clear()
        for (const [color, width, up] of [
          [INK, 15, 0],
          [ICE[1], 7, -2],
        ] as const) {
          for (let i = 0; i <= 16; i += 1) {
            const x = homeX - half + (i / 16) * 2 * half
            const y = homeY + 4 + up + downAt(i / 16, by)
            if (i) rope.lineTo(x, y)
            else rope.moveTo(x, y)
          }
          rope.stroke({ color, width, cap: "round", join: "round" })
        }
        clothes.forEach((one, i) => {
          const part = (i + 0.9) / (clothes.length + 0.8)
          const x = homeX - half + part * 2 * half
          one.position.set(x, homeY + 6 + downAt(part, by))
          one.rotation = Math.sin(age / 31 + x) * 0.07
          one.skew.x = Math.sin(age / 23 + x) * 0.06
        })
        const him = now.rooms[now.at].foes.find(({ flight }) => flight)
        const isOn = him?.flight?.on === id
        for (const { halo } of near) {
          // While he is on it, its pulleys say what can be done.
          halo.alpha = isOn ? 0.45 + 0.3 * Math.sin(age / 5) : 0
        }
        near.forEach(({ one }, i) => {
          one.rotation = Math.sin(spins) * 0.004 * spins * (i ? -1 : 1)
        })
      },
    }
  },
}
