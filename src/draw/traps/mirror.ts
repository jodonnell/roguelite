import { Container, Graphics } from "pixi.js"
import { DELAY, echoesOf, GLASS, heartOf } from "@/src/sim/traps/mirror"
import {
  along,
  alongLines,
  line,
  ring,
  round,
  spot,
  wash,
} from "../glass/brush"
import { lampEye, type Look } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { redHalo, type TrapLook, WARM } from "./figure"
import { smooth } from "../between"
import { EDGE, EMBER } from "../danger/hot"

const NIGHT = "#1a0a2c"
const SILVER = "#b8c4e8"
const GOLD = "#c98a3c"
const RIM = GLASS + 26

/** Its frame has a chin above and curls below: it would rather hang the other way up. */
const frame: Glass = [
  ...[-1, 1].flatMap((side) =>
    [-1, 1].map((down) => ({
      points: [
        side * 44,
        down * (RIM - 24),
        side * 70,
        down * (RIM - 4),
        side * 92,
        down * (RIM - 22),
        side * 88,
        down * (RIM - 48),
        side * 74,
        down * (RIM - 52),
      ],
      colors: [GOLD],
      light: 0.9,
      outer: 5,
      painted: {
        deep: "#6a2a5a",
        high: "#ffe08a",
        round: 12,
        strokes: [
          line(
            ring(side * 76, down * (RIM - 30), 9, 9, 0, 5).slice(0, 22),
            3.4,
          ),
        ],
      },
    })),
  ),
  {
    points: round(0, 0, RIM - 4),
    colors: [GOLD, "#d89a48"],
    light: 0.95,
    outer: 6,
    cut: (x, y) => Math.floor((Math.atan2(y, x) / Math.PI + 1) * 4),
    painted: {
      deep: "#6a2a5a",
      high: "#ffe08a",
      round: 12,
      hatch: 0.1,
      strokes: along(ring(0, 0, RIM - 15), 18, (x, y) =>
        spot(round(x, y, 3.4), "ink"),
      ),
    },
  },
]

/** What is in the glass: a face the wrong way up, that is never of one's own opinion. */
const face = (look: Look, frown: number): Glass => [
  {
    points: round(0, 0, GLASS - 2),
    colors: [SILVER, "#a4b0dc", "#c8d0ee"],
    light: 0.92,
    outer: 5,
    inner: 2.6,
    cut: alongLines([-80, 30, -20, 10, 80, -44]),
    painted: {
      deep: "#3c3a8a",
      high: "#fdf6e0",
      round: 24,
      hatch: 0.1,
      strokes: [
        // Its brows are below, and its mouth is above.
        line([-42, 34, -26, 30 + frown, -10, 26], 6),
        line([42, 34, 26, 30 + frown, 10, 26], 6),
        line([-22, -34, 0, -34 + frown * 1.4, 22, -34], 6),
        line([-5, 4, -8, -10, 2, -14], 3.4, { strength: 0.6 }),
        wash([-46, -6, -34, -16], 12, 0.3),
        wash([-50, 44, 0, -2, 40, -50], 9, 0.5, "light"),
      ],
    },
  },
  ...[-25, 25].flatMap((x) =>
    lampEye(
      {
        x,
        y: 12,
        size: 12,
        color: look === "angry" ? "#ff4a24" : "#ffc23a",
        high: look === "angry" ? "#ffc070" : "#fff8c0",
        inward: x < 0 ? 1 : -1,
        dark: NIGHT,
      },
      look,
    ),
  ),
]
const faces = {
  idle: face("sly", 4),
  windup: face("wide", -4),
  strike: face("angry", 8),
}

export const mirror: TrapLook = {
  glasses: [frame, ...Object.values(faces)],
  splinters: [SILVER, "#fdf6e0", "#ffe08a"],
  create(trap) {
    const { x, y } = heartOf(trap)
    const blows = new Graphics()
    const halo = redHalo(frame)
    const heads = Object.entries(faces).map(([mood, glass]) => ({
      mood,
      view: createPart(glass).view,
    }))
    const inside = new Container({ children: heads.map(({ view }) => view) })
    const glass = new Container({
      children: [halo, createPart(frame).view, inside],
      x,
      y,
    })
    let glare = 0
    /** A blow as a sickle that is swung upwards, as large as `much` of it. */
    const drawBlow = (
      x_: number,
      middle: number,
      half: number,
      much: number,
      { alpha, back }: Readonly<{ alpha: number; back: number }>,
    ) => {
      const sickle = (inner: number) =>
        Array.from({ length: 11 }, (_, i) => {
          const turn = Math.PI * (0.05 + (0.9 * i) / 10)
          return [
            x_ - Math.cos(turn) * half,
            middle - 55 + Math.sin(turn) * 118 * inner + back * 30,
          ]
        })
      const shape = [...sickle(1), ...sickle(1 - 0.55 * much).reverse()].flat()
      blows.poly(shape).fill({ color: "#fdf6e0", alpha })
      blows
        .poly(shape)
        .stroke({ color: EMBER, width: 6, alpha, join: "round" })
        .poly(shape)
        .stroke({ color: EDGE, width: 2.5, alpha, join: "round" })
    }
    return {
      view: new Container({ children: [glass] }),
      front: blows,
      draw(now, _, time) {
        const echoes = echoesOf(now)
        const nearest = Math.max(0, ...echoes.map(({ steps }) => steps))
        glare = Math.min(1, nearest / DELAY)
        const mood =
          now.mood === "strike" ? "strike" : glare > 0 ? "windup" : "idle"
        for (const head of heads) head.view.visible = head.mood === mood
        halo.alpha = mood === "strike" ? 0.7 : glare
        inside.scale.set(1 - 0.04 * glare)
        glass.rotation =
          Math.sin(time / 50) * 0.02 + Math.sin(time * 1.4) * glare * 0.05
        blows.clear()
        for (const { x: at, y: middle, half, steps } of echoes) {
          if (steps < DELAY) {
            const part = Math.max(0.02, steps / DELAY)
            // It shows there already, thin and low, and is swung back.
            drawBlow(at, middle, half, 0.25 + 0.3 * smooth(part), {
              alpha: 0.25 + 0.5 * part,
              back: smooth(part) * 0.5,
            })
            continue
          }
          // The blow itself, as a sickle that is swung upwards
          const part = (steps - DELAY + 1) / 9
          drawBlow(at, middle, half, 1, { alpha: 1 - part * 0.7, back: 0 })
        }
      },
      lights: () =>
        glare > 0
          ? [{ x, y, reach: 220, color: WARM, strength: glare * 0.6 }]
          : [],
    }
  },
}
