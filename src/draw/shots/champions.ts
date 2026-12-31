import { Container } from "pixi.js"
import type { ShotLook } from "@/src/sim/shots"
import { disc, eyes, NIGHT, NO_LEAD } from "../foes/pieces"
import { fan, strips } from "../glass/cuts"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse } from "../glass/shapes"
import {
  DANGER,
  FRIENDLY,
  SCALE,
  type ShotView,
  turnAhead,
  withHalo,
} from "./shotView"

/*
 * What champions throw. Those that fly point to the right.
 */

/** A candle flame that has come off its wick. */
const ember: Glass = [
  {
    points: [26, 0, 18, -16, 0, -21, -20, -14, -58, 0, -20, 14, 0, 21, 18, 16],
    colors: ["#ff8a2e", "#ffa92e"],
    light: 1.6,
    outer: 4,
    cut: (_, y) => (y < 0 ? 0 : 1),
  },
  {
    points: [18, 0, 10, -9, -4, -9, -26, 0, -4, 9, 10, 9],
    colors: ["#fff2b0"],
    light: 1.8,
    outer: 1.6,
  },
]

/** A tone, as a bell writes it down. */
const note: Glass = [
  {
    points: [
      4, 8, 4, -44, 12, -46, 20, -30, 34, -22, 32, -4, 24, -14, 13, -20, 13, 10,
    ],
    colors: ["#ffcf4a", "#ffe27a"],
    isSharp: true,
    light: 1.4,
    outer: 4.5,
    cut: (_, y) => (y < -22 ? 0 : 1),
  },
  {
    points: ellipse(-6, 12, 21, 16, 14),
    colors: ["#ffcf4a", "#ffb93a", "#fff0a0"],
    light: 1.45,
    outer: 5,
    cut: (x) => (x < -12 ? 0 : x < 2 ? 1 : 2),
  },
]

/** One that the moon has shaken off. */
const star: Glass = [
  {
    points: Array.from({ length: 10 }, (_, i) => {
      const way = (i * Math.PI) / 5 - Math.PI / 2
      const far = i % 2 ? 14 : 31
      return [Math.cos(way) * far, Math.sin(way) * far]
    }).flat(),
    colors: ["#fff3b0", "#ffe07a"],
    isSharp: true,
    light: 1.6,
    outer: 4.6,
    inner: 2.4,
    cut: (x, y) => Math.floor(((Math.atan2(y, x) + Math.PI) / Math.PI) * 5),
  },
  disc(0, 0, 7, 7, "#ffffff", { light: 1.8, outer: 2 }),
]
const starTail: Glass = [
  {
    points: [0, -10, -34, -7, -86, 0, -34, 7, 0, 10],
    colors: ["#8fa2ff"],
    light: 1.4,
    outer: NO_LEAD,
  },
]

/** Air from between two covers, with the pages that it has torn out. */
const gust: Glass = [
  {
    points: [
      -74, 0, -52, -18, -34, -52, 0, -76, 34, -66, 46, -42, 32, -28, 14, -38, 6,
      -24, 22, -10, 44, 0,
    ],
    colors: ["#d8f0ff", "#fff8e4", "#a9d8ff"],
    light: 1.35,
    cut: strips(0.5, 24),
  },
  {
    points: [-46, -58, -18, -84, -2, -70, -30, -44],
    colors: ["#ffe2a0"],
    isSharp: true,
    light: 1.2,
    outer: 4,
  },
  {
    points: [16, -86, 42, -94, 50, -74, 24, -68],
    colors: ["#fff0c4"],
    isSharp: true,
    light: 1.2,
    outer: 4,
  },
]

/** A fat drop of burning wax. */
const drop: Glass = [
  {
    points: [
      30, 0, 24, -20, 4, -28, -16, -20, -34, -8, -60, -4, -36, 4, -18, 20, 4,
      28, 24, 20,
    ],
    colors: ["#f0708f", "#ff9ab0", "#e85f86"],
    light: 1.15,
    outer: 5.5,
    cut: (x, y) => (x < -10 ? 0 : 1) + (y < 0 ? 0 : 1),
  },
  disc(10, 0, 11, 13, "#ffc85a", { light: 1.7, outer: 2.4 }),
]

/** All the ink that a pot holds, in one ball, and it isn't glad of it. */
const ball: Glass = [
  {
    points: ellipse(0, 0, 46, 46, 24),
    colors: ["#6a35d8", "#8a4ff0", "#5a2ac8", "#7a3ff0"],
    light: 1.15,
    outer: 6.5,
    cut: fan(0, 0, 7, [18]),
  },
  {
    points: [-32, -16, -20, -32, -4, -38, -14, -26, -24, -12],
    colors: ["#e6d4ff"],
    light: 1.6,
    outer: 1.8,
  },
]
const ballFace: Glass = [
  ...eyes(
    {
      at: [
        [-6, -4],
        [22, -4],
      ],
      size: 11,
    },
    "wide",
  ),
  disc(10, 20, 9, 7, NIGHT, { light: 0.4, outer: 2.4 }),
]

export const championShotGlass = [
  ember,
  note,
  star,
  starTail,
  gust,
  drop,
  ball,
  ballFace,
]

type ChampionLook = "ember" | "note" | "star" | "gust" | "drop" | "ball"

export const championShots: Readonly<
  Record<Extract<ShotLook, ChampionLook>, () => ShotView>
> = {
  ember() {
    const view = withHalo(ember, DANGER)
    return {
      view,
      draw(shot, age) {
        turnAhead(view, shot)
        const flicker = Math.sin(age * 0.9) * 0.12
        view.scale.set(SCALE * (1 + flicker), SCALE * (1 - flicker * 0.6))
      },
    }
  },
  note() {
    const view = withHalo(note, DANGER)
    return {
      view,
      draw(shot, age) {
        // It hums into being, and out of it.
        const left = ((shot.lasts ?? Infinity) - age) / 12
        const big = Math.max(0.2, Math.min(1, age / 6, left))
        view.rotation = Math.sin(age * 0.18) * 0.28
        view.scale.set(SCALE * big * (1 + Math.sin(age * 0.5) * 0.06))
      },
    }
  },
  star() {
    const inner = withHalo(star, DANGER)
    const tail = createPart(starTail).view
    const view = new Container({ children: [tail, inner] })
    return {
      view,
      draw(shot, age) {
        inner.rotation = age * 0.11 * Math.sign(shot.vx || 1)
        inner.scale.set(SCALE)
        tail.rotation = Math.atan2(shot.vy, shot.vx)
        tail.scale.set(SCALE * Math.min(1, age / 10), SCALE)
        tail.alpha = 0.6 + Math.sin(age * 0.7) * 0.15
      },
    }
  },
  gust() {
    const inner = withHalo(gust, DANGER)
    const view = new Container({ children: [inner] })
    return {
      view,
      draw(shot, age) {
        const left = ((shot.lasts ?? Infinity) - age) / 10
        const big = Math.max(0.1, Math.min(1, 0.4 + age / 8, left))
        const roll = Math.sin(age * 0.7) * 0.07
        inner.y = shot.height / 2
        inner.skew.x = -roll * 1.5
        inner.scale.set(
          SCALE * 0.9 * Math.sign(shot.vx),
          SCALE * 0.9 * big * (1 + roll),
        )
      },
    }
  },
  drop() {
    const view = withHalo(drop, DANGER)
    return {
      view,
      draw(shot, age) {
        turnAhead(view, shot)
        const wobble = Math.sin(age * 0.45) * 0.09
        view.scale.set(SCALE * (1 + wobble), SCALE * (1 - wobble))
      },
    }
  },
  ball() {
    const halo = createHalo(ball)
    const body = createPart(ball)
    const face = createPart(ballFace).view
    const view = new Container({ children: [halo, body.view, face] })
    return {
      view,
      draw(shot, age) {
        halo.tint = shot.isFriendly ? FRIENDLY : DANGER
        body.flash(shot.isFriendly && age < 6)
        const way = Math.sign(shot.vx || 1)
        // It rolls, and is pressed flat where it bounces.
        const fast = Math.min(0.2, Math.abs(shot.vy) * 0.014)
        body.view.rotation = age * 0.09 * way
        face.rotation = shot.vy * 0.02 * way
        view.scale.set(SCALE * way * (1.06 - fast), SCALE * (0.96 + fast))
      },
    }
  },
}
