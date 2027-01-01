import { Container } from "pixi.js"
import { line, spot } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { DYING_STEPS, SCALE, shotGlass, type ShotView } from "./shotView"

/* What burns on the floor: wax, and a flame that is on the side of the hero. */

/** Burning wax: the pool, and one of the flames on it. */
const pool: Glass = [
  {
    points: [
      -48, 0, -40, -11, -14, -15, 14, -13, 40, -12, 48, 0, 20, 6, -22, 6,
    ],
    colors: ["#ee9a72"],
    light: 1.15,
    painted: {
      deep: "#8a2a54",
      high: "#fff0c0",
      round: 9,
      strokes: [line([-32, -5, -6, -8, 24, -7], 3, { paint: "light" })],
    },
  },
]

const flame: Glass = [
  {
    points: [-13, 0, -14, -16, -4, -34, 2, -56, 9, -32, 15, -15, 12, 0, 0, 5],
    colors: ["#ff7a1e"],
    light: 1.35,
    outer: 4,
    painted: {
      deep: "#ff3a10",
      high: "#ffc83a",
      relief: 0.6,
      strokes: [spot([-7, -3, -7, -12, 1, -31, 7, -13, 6, -3], "#fff3b0")],
    },
  },
]

/** Most of the flame, as a small heart is lost between three of them. */
const FLAME_HEART = [-10, -2, -11, -15, -3, -30, 2, -47, 7, -29, 12, -14, 9, -2]

/** A flame that is on the hero's side: green, with a heart of gold. */
const kindFlame: Glass = [
  {
    points: [-13, 0, -14, -16, -4, -34, 2, -56, 9, -32, 15, -15, 12, 0, 0, 5],
    colors: ["#2fc894"],
    light: 1.3,
    outer: 4,
    painted: {
      deep: "#1470a0",
      high: "#a8ffc0",
      relief: 0.6,
      strokes: [spot([-7, -3, -7, -12, 1, -31, 7, -13, 6, -3], "#fff3a0")],
    },
  },
]

const FLAMES = [
  { x: -22, tall: 0.62 },
  { x: 24, tall: 0.58 },
  { x: 2, tall: 1 },
]

export const fireShotHalos = [flame, kindFlame]

export const fireShotGlass = [...fireShotHalos, pool]

export const fireShots = {
  puddle(glow) {
    const flames = FLAMES.map(({ x }) => {
      const one = shotGlass(flame, glow, FLAME_HEART)
      one.position.set(x, -8)
      return one
    })
    const inner = new Container({
      children: [shotGlass(pool, glow), ...flames],
    })
    const view = new Container({ children: [inner] })
    return {
      view,
      draw(shot, age) {
        const left = shot.lasts ? (shot.lasts - age) / DYING_STEPS : 1
        const big = Math.max(0.25, Math.min(1, age / 8, left))
        inner.y = shot.height / 2 - 2
        inner.scale.set(SCALE * (0.4 + 0.6 * big), SCALE)
        flames.forEach((one, i) => {
          const flicker = Math.sin(age / 4 + i * 2.2 + shot.x) * 0.14
          one.scale.set(
            0.7 + 0.3 * big - flicker * 0.5,
            (FLAMES[i].tall + flicker) * big * 1.05,
          )
          one.rotation = Math.sin(age / 7 + i * 1.7) * 0.12
        })
      },
    }
  },
  flame(glow) {
    const inner = shotGlass(kindFlame, glow)
    const view = new Container({ children: [inner] })
    return {
      view,
      draw(shot, age) {
        const left = shot.lasts ? (shot.lasts - age) / DYING_STEPS : 1
        const big = Math.max(0.2, Math.min(1, age / 6, left))
        const flicker = Math.sin(age / 4 + shot.x) * 0.12
        inner.y = shot.height / 2 - 2
        inner.scale.set(big * (1 - flicker * 0.5), big * (1 + flicker))
        inner.rotation = Math.sin(age / 7 + shot.x) * 0.1
      },
    }
  },
} satisfies Record<string, (glow: string) => ShotView>
