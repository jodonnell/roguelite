import { Container, Graphics } from "pixi.js"
import { ALARM_REACH, RINGS, TICKS } from "@/src/sim/foes/insomniarchNight"
import { line, ring, spot, wash } from "../glass/brush"
import { lampEye } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { limb, soften } from "../glass/shapes"
import { DANGER } from "../danger/hot"
import { SCALE, type ShotView, shotGlass } from "./shotView"

const WOOL = { deep: "#6a5ac0", high: "#fffdf2", round: 15 }
const puff = (x: number, y: number, r: number) => ({
  points: ring(x, y, r).slice(0, 24),
  colors: ["#eee6ff"],
  light: 1.3,
  outer: 5.5,
  painted: {
    ...WOOL,
    strokes: [
      line(ring(x, y, r * 0.5, r * 0.45, 0.6, 4.4), 2.8, { strength: 0.6 }),
    ],
  },
})

/** A sheep out of a dream: a cloud with a worried face. It runs to the right. */
const sheep: Glass = [
  puff(-38, 2, 24),
  puff(-18, -22, 27),
  puff(14, -24, 26),
  puff(-16, 18, 25),
  puff(16, 14, 28),
  {
    points: soften([24, -34, 46, -40, 64, -22, 66, -2, 52, 10, 34, 4, 24, -14]),
    colors: ["#5a46a8"],
    light: 1.15,
    outer: 5,
    painted: {
      deep: "#1c0c4c",
      high: "#c4b4ff",
      round: 10,
      strokes: [line([54, 2, 60, 0, 63, -4], 2.6)],
    },
  },
  {
    points: limb([30, -30, 14, -26, 6, -14], [6, 8, 4]),
    colors: ["#5a46a8"],
    light: 1.2,
    outer: 4,
    painted: { deep: "#1c0c4c", high: "#c4b4ff", round: 5 },
  },
  ...lampEye(
    {
      x: 49,
      y: -20,
      size: 8,
      color: "#ff7a3a",
      high: "#fff0c0",
      inward: 1,
      dark: "#1a0a2c",
    },
    "wide",
  ),
]
const leg: Glass = [
  {
    points: limb([0, 0, 0, 30], [6, 5]),
    colors: ["#5a46a8"],
    light: 1.15,
    outer: 4.5,
    painted: { deep: "#1c0c4c", high: "#c4b4ff", round: 4 },
  },
]

const BRASS = { deep: "#8a2f5c", high: "#fff6c0", round: 9 }
/** An alarm clock. It has stood at five to seven for some time. */
const clock: Glass = [
  ...[-1, 1].map((side) => ({
    points: limb([side * 20, 26, side * 30, 42], [6, 5]),
    colors: ["#e8a038"],
    light: 1.2,
    outer: 4,
    painted: BRASS,
  })),
  ...[-1, 1].map((side) => ({
    points: soften([
      side * 6, -36, side * 12, -56, side * 34, -52, side * 42, -30, side * 22,
      -24,
    ]), // prettier-ignore
    colors: ["#ffc860"],
    light: 1.35,
    outer: 5,
    painted: BRASS,
  })),
  {
    points: ring(0, 2, 41).slice(0, 24),
    colors: ["#e8a038"],
    light: 1.25,
    outer: 6,
    painted: BRASS,
  },
  {
    points: ring(0, 2, 29).slice(0, 24),
    colors: ["#fff4dc"],
    light: 1.4,
    outer: 4,
    painted: {
      deep: "#a080c8",
      high: "#fffdf2",
      round: 7,
      strokes: [
        line([0, 3, -8, -14], 5),
        line([0, 3, -15, 10], 4.4),
        spot(ring(0, 2, 4).slice(0, 24), "ink"),
        wash([-22, 14, 0, 24, 20, 14], 6, 0.3),
      ],
    },
  },
]

export const insomniarchShotGlass = [sheep, leg, clock]

export const insomniarchShots = {
  sheep(glow) {
    const legs = [-26, -10, 12, 26].map((x) => {
      const { view } = createPart(leg)
      view.position.set(x, 26)
      return view
    })
    const body = new Container({ children: [...legs, shotGlass(sheep, glow)] })
    const view = new Container({ children: [body] })
    return {
      view,
      draw({ vx, vy, isDown, isFriendly }, age) {
        const way = vx < 0 ? -1 : 1
        body.scale.set(way * SCALE * 1.28, SCALE * 1.28)
        const hops = isDown ? 0 : Math.abs(Math.sin(age * 0.34)) * 7
        body.y = -hops - 4
        // It looks where it will come down, and rolls over if it was sent back.
        body.rotation = isFriendly
          ? age * 0.3 * way
          : isDown
            ? vy * 0.028 * way
            : Math.sin(age * 0.34) * 0.06
        for (const [i, one] of legs.entries()) {
          one.rotation = isDown
            ? i < 2
              ? 0.9
              : -0.9
            : Math.sin(age * 0.5 + i * 1.7) * 0.8
        }
      },
    }
  },
  alarm(glow) {
    const face = shotGlass(clock, glow)
    const rings = new Graphics()
    const view = new Container({ children: [rings, face] })
    return {
      view,
      draw({ isDown, isEcho, isFriendly, height }, age) {
        rings.clear()
        face.scale.set(SCALE * 1.1)
        if (!isDown || isFriendly) {
          face.rotation = age * 0.24
          face.y = 0
          return
        }
        if (isEcho) {
          const since = age - TICKS
          face.rotation = Math.sin(age * 2.4) * 0.24
          face.y = -Math.abs(Math.sin(age * 0.9)) * 12
          const loud = 1 - since / RINGS
          for (const i of [0, 1, 2]) {
            const part = ((since * 0.035 + i / 3) % 1) * loud
            rings
              .circle(0, 0, 40 + part * 190)
              .stroke({ color: "#ffd878", width: 6, alpha: (1 - part) * loud })
          }
          return
        }
        // It ticks, and holds its breath before it goes off.
        const left = (TICKS - age) / TICKS
        const beat = age % 14 < 4 ? 1 : 0
        face.rotation =
          (age % 28 < 14 ? 1 : -1) * 0.1 * beat +
          (left < 0.25 ? Math.sin(age * 2.2) * 0.1 : 0)
        face.y = 0
        const near = 1 - left
        rings
          .ellipse(0, height / 2, ALARM_REACH, 16)
          .stroke({ color: "#1a0a2c", width: 10, alpha: near })
          .ellipse(0, height / 2, ALARM_REACH, 16)
          .stroke({ color: DANGER, width: 5, alpha: 0.25 + near * 0.75 })
      },
    }
  },
} satisfies Record<string, (glow: string) => ShotView>
