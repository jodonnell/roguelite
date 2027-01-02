import { Container } from "pixi.js"
import { line, spot, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { shotGlass, type ShotView } from "./shotView"

/*
 * What is hot on the floor, for a moment: a wave of wax that runs along it, a flare where
 * something burning has come down, and a flame that is on the side of the hero.
 */

type Fire = Readonly<Record<"low" | "main" | "tip" | "heart", `#${string}`>>

const HOT: Fire = {
  low: "#e0301a",
  main: "#ff7a1e",
  tip: "#ffc83a",
  heart: "#fff3b0",
}
/** That of the hero is green, with a heart of gold. */
const KIND: Fire = {
  low: "#14708a",
  main: "#22b890",
  tip: "#9cf5b4",
  heart: "#fff3a0",
}

/** A large flame with its foot on 0, 0: one tongue around another, and both bend over. */
const flameOf = ({ low, main, tip, heart }: Fire): Glass => [
  {
    points: [
      -22, 0, -27, -20, -17, -42, -19, -58, -8, -50, 3, -72, 8, -94, 15, -70,
      25, -46, 27, -20, 20, 0, 0, 6,
    ],
    colors: [main],
    light: 1.3,
    outer: 4.5,
    painted: {
      deep: low,
      high: tip,
      round: 16,
      grain: Math.PI / 2,
      strokes: [
        line([-15, -14, -13, -32, -12, -46], 3, { paint: "light" }),
        wash([14, -60, 18, -36, 16, -14], 8, 0.5, tip),
      ],
    },
  },
  {
    points: [-12, 0, -14, -15, -5, -32, 4, -54, 10, -32, 14, -15, 11, 0, 0, 4],
    colors: [heart],
    light: 1.55,
    outer: 3,
    painted: { deep: tip, high: "#fffbe0", round: 9 },
  },
]
const hotFlame = flameOf(HOT)
const kindFlame = flameOf(KIND)
/** Most of its inner tongue. */
const HEART = [-8, -2, -9, -14, -3, -28, 4, -44, 8, -28, 10, -14, 7, -2]

/** Hot wax that runs to the right, and curls over. Its foot is at 0. */
const wave: Glass = [
  {
    points: [
      -62, 3, -44, -7, -27, -19, -13, -39, 6, -54, 29, -55, 46, -43, 49, -28,
      40, -33, 30, -31, 26, -20, 32, -8, 46, 3, 20, 7, -30, 7,
    ],
    colors: ["#ee9a72"],
    light: 1.25,
    outer: 5,
    painted: {
      deep: "#8a2a54",
      high: "#fff0c0",
      round: 20,
      strokes: [
        line([-48, -3, -24, -14, -8, -34, 10, -46, 30, -48], 4, {
          paint: "light",
        }),
        line([-24, 0, 0, -14, 12, -32], 3, { paint: "#b8481e" }),
        spot([22, -44, 34, -46, 42, -39, 33, -40], "#fff6d0"),
      ],
    },
  },
]
const WAVE_HEART = [-22, -4, -6, -20, 8, -38, 24, -40, 18, -24, 20, -10, 24, -3]
/** They trail from its back. */
const TRAILING = [
  { x: -30, y: -8, tall: 0.5, lean: -0.95 },
  { x: -6, y: -30, tall: 0.62, lean: -0.75 },
]

/** What a splash of soup does: it leaps up in three tongues, and lets go of drops. */
const splash: Glass = [
  {
    points: limb([-28, -4, -30, -34, -20, -50], [7, 8, 3]),
    colors: ["#ff6a2a"],
    light: 1.35,
    outer: 4,
    painted: { deep: "#a8142a", high: "#ffd070", round: 7 },
  },
  {
    points: limb([28, -4, 31, -30, 23, -44], [7, 8, 3]),
    colors: ["#ff6a2a"],
    light: 1.35,
    outer: 4,
    painted: { deep: "#a8142a", high: "#ffd070", round: 7 },
  },
  {
    points: [
      -36, 4, -30, -10, -14, -22, -10, -48, 1, -74, 11, -50, 15, -22, 30, -10,
      36, 4, 0, 8,
    ],
    colors: ["#ff8a2e"],
    light: 1.4,
    outer: 4.5,
    painted: {
      deep: "#b8201e",
      high: "#ffe08a",
      round: 14,
      strokes: [line([-3, -12, -2, -36, 2, -58], 4, { paint: "light" })],
    },
  },
]
const SPLASH_HEART = [-14, -3, -6, -20, 1, -48, 7, -20, 14, -3]

export const fireShotHalos = [hotFlame, kindFlame, splash]

export const fireShotGlass = [...fireShotHalos, wave]

/** How high it is by how much of its time is over: up at once, and down again. */
const leap = (part: number) =>
  part < 0.25
    ? 0.35 + 0.65 * Math.sin((part / 0.25) * (Math.PI / 2))
    : Math.max(0.12, 1 - ((part - 0.25) / 0.75) ** 2)

const WAVE_SIZE = 0.82
/** In the glass it is so high, so that what is seen is what hurts. */
const FLAME_HIGH = 84
const FLAME_WIDE = 50
const SPLASH_HIGH = 66
const SPLASH_WIDE = 62

export const fireShots = {
  puddle(glow) {
    const body = shotGlass(wave, glow, WAVE_HEART)
    const trails = TRAILING.map(({ x, y }) => {
      const one = shotGlass(hotFlame, glow, HEART)
      one.position.set(x, y)
      return one
    })
    const running = new Container({ children: [...trails, body] })
    const flare = shotGlass(hotFlame, glow, HEART)
    const view = new Container({ children: [running, flare] })
    return {
      view,
      draw(shot, age) {
        const isRunning = shot.vx !== 0
        running.visible = isRunning
        flare.visible = !isRunning
        const foot = shot.height / 2 - 2
        const part = Math.min(1, age / (shot.lasts ?? 30))
        if (!isRunning) {
          const sway = Math.sin(age * 0.6 + shot.x)
          flare.y = foot
          flare.scale.set(
            (shot.width / FLAME_WIDE) * (1.1 - 0.15 * leap(part)),
            (shot.height / FLAME_HIGH) * 1.5 * leap(part),
          )
          flare.skew.x = sway * 0.1
          return
        }
        // It heaves itself up, rolls, and sinks at the end of its way.
        const up = Math.min(1, 0.4 + age / 8, (1 - part) * 5 + 0.25)
        const roll = Math.sin(age * 0.5) * 0.06
        running.y = foot
        running.scale.set(Math.sign(shot.vx) * WAVE_SIZE, WAVE_SIZE * up)
        running.skew.x = -roll
        trails.forEach((one, i) => {
          const lick = Math.sin(age * 0.55 + i * 2.4) * 0.16
          const { tall, lean } = TRAILING[i]
          one.scale.set(tall * (1 - lick * 0.5), tall * (1 + lick))
          one.rotation = lean + lick * 0.5
        })
      },
    }
  },
  /** It leaps up, and falls back. */
  splash(glow) {
    const inner = shotGlass(splash, glow, SPLASH_HEART)
    const view = new Container({ children: [inner] })
    return {
      view,
      draw(shot, age) {
        const up = leap(Math.min(1, age / (shot.lasts ?? 24)))
        inner.y = shot.height / 2 - 2
        inner.scale.set(
          (shot.width / SPLASH_WIDE) * (1.25 - 0.25 * up),
          (shot.height / SPLASH_HIGH) * 1.25 * up,
        )
      },
    }
  },
  flame(glow) {
    const inner = shotGlass(kindFlame, glow)
    const view = new Container({ children: [inner] })
    return {
      view,
      draw(shot, age) {
        const left = shot.lasts ? (shot.lasts - age) / 14 : 1
        const big = Math.max(0.1, Math.min(1, 0.3 + age / 6, left))
        const lick = Math.sin(age * 0.4 + shot.x) * 0.12
        inner.y = shot.height / 2 - 2
        inner.scale.set(0.75 * big * (1 - lick * 0.5), 0.75 * big * (1 + lick))
        inner.skew.x = Math.sin(age * 0.23 + shot.x) * 0.14
      },
    }
  },
} satisfies Record<string, (glow: string) => ShotView>
