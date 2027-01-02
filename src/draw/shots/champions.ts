import { Container } from "pixi.js"
import type { ShotLook } from "@/src/sim/shots"
import { mix } from "../between"
import { NO_LEAD } from "../foes/pieces"
import { between, line, spot, wash } from "../glass/brush"
import { lampEye } from "../glass/gaze"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse } from "../glass/shapes"
import {
  breaksInto,
  SCALE,
  type ShotView,
  turnAhead,
  shotGlass,
} from "./shotView"
import { createHot, DANGER } from "../danger/hot"

/*
 * What champions throw. Those that fly point to the right.
 */

/** A candle flame that has come off its wick. */
const ember: Glass = [
  {
    points: [26, 0, 18, -16, 0, -21, -20, -14, -58, 0, -20, 14, 0, 21, 18, 16],
    colors: ["#ff8a1e"],
    light: 1.35,
    outer: 4,
    painted: {
      deep: "#ff3a10",
      high: "#ffd04a",
      relief: 0.6,
      strokes: [
        spot([19, 0, 12, -10, 0, -11, -30, 0, 0, 11, 12, 10], "#fff3b0"),
      ],
    },
  },
]

/** A tone, as a bell writes it down. */
const note: Glass = [
  {
    points: [
      4, 8, 4, -44, 12, -46, 20, -30, 34, -22, 32, -4, 24, -14, 13, -20, 13, 10,
    ],
    colors: ["#ffc03a"],
    isSharp: true,
    light: 1.4,
    outer: 4.5,
    painted: { deep: "#b8481e", high: "#fff6b8", round: 6 },
  },
  {
    points: ellipse(-6, 12, 21, 16, 14),
    colors: ["#ffc03a"],
    light: 1.45,
    outer: 5,
    painted: {
      deep: "#b8481e",
      high: "#fffbd0",
      round: 15,
      strokes: [line([-20, 18, -10, 23, 2, 21], 3)],
    },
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
    colors: ["#ffd04a"],
    isSharp: true,
    light: 1.35,
    outer: 4.6,
    painted: {
      deep: "#b8481e",
      high: "#ffffe0",
      round: 12,
      strokes: [
        // Each point is folded, as if it was of tin.
        ...Array.from({ length: 5 }, (_, i) => {
          const way = (i * Math.PI * 2) / 5 - Math.PI / 2
          const [x, y] = [Math.cos(way), Math.sin(way)]
          return line([x * 8, y * 8, x * 17, y * 17, x * 27, y * 27], 2.6)
        }),
        wash([-1, 0, 1, 0], 13, 0.9, "#ffffff"),
      ],
    },
  },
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
    colors: ["#b8dcf4"],
    light: 1.4,
    outer: 6,
    painted: {
      deep: "#4a5ccc",
      high: "#ffffff",
      round: 20,
      strokes: [
        line([-54, -8, -30, -28, -14, -56, 14, -62], 4, { paint: "#ffffff" }),
        line([-30, -4, -10, -16, -2, -40, 20, -50], 3, { strength: 0.6 }),
      ],
    },
  },
  ...[
    [-46, -58, -18, -84, -2, -70, -30, -44],
    [16, -86, 42, -94, 50, -74, 24, -68],
  ].map((points) => ({
    points,
    colors: ["#f8e6b8"],
    isSharp: true,
    light: 1.25,
    outer: 4,
    painted: {
      deep: "#9a6a8a",
      high: "#ffffff",
      strokes: between(
        [
          mix(points[0], points[6], 0.3) + 5,
          mix(points[1], points[7], 0.3) - 1,
          mix(points[2], points[4], 0.3) - 5,
          mix(points[3], points[5], 0.3) + 1,
        ],
        [
          mix(points[0], points[6], 0.7) + 5,
          mix(points[1], points[7], 0.7) - 1,
          mix(points[2], points[4], 0.7) - 5,
          mix(points[3], points[5], 0.7) + 1,
        ],
        2,
        (at) => line(at, 2, { width: [2], strength: 0.6 }),
      ),
    },
  })),
]

/** A fat drop of burning wax. */
const drop: Glass = [
  {
    points: [
      30, 0, 24, -20, 4, -28, -16, -20, -34, -8, -60, -4, -36, 4, -18, 20, 4,
      28, 24, 20,
    ],
    colors: ["#ee9a72"],
    light: 1.3,
    outer: 5.5,
    painted: {
      deep: "#8a2a54",
      high: "#fff0c0",
      round: 20,
      strokes: [
        // It still burns inside.
        wash([4, 2, 12, 2], 24, 0.9, "#ffd04a"),
        line([-44, -1, -26, -5, -10, -12], 3, { paint: "light" }),
      ],
    },
  },
]

/** All the ink that a pot holds, in one ball, and it isn't glad of it. */
const ball: Glass = [
  {
    points: ellipse(0, 0, 46, 46, 24),
    colors: ["#6a38e0"],
    light: 1.25,
    outer: 6.5,
    painted: {
      deep: "#1e0c66",
      high: "#d0a8ff",
      round: 40,
      hatch: 0.1,
      // As it rolls, one sees by these that it does.
      strokes: [
        line([-36, 6, -22, 26, 0, 36], 4, { paint: "light" }),
        line([-14, -36, 8, -39, 26, -28], 4, { paint: "light" }),
        spot([-32, -16, -20, -32, -8, -36, -14, -26, -24, -12], "#f0e4ff"),
      ],
    },
  },
]
const ballFace: Glass = [
  ...[-6, 22].flatMap((x, i) =>
    lampEye(
      {
        x,
        y: -4,
        size: 10,
        color: "#ffb02e",
        high: "#fff6b0",
        inward: i ? -1 : 1,
        dark: "#160838",
      },
      "wide",
    ),
  ),
  {
    points: ellipse(10, 20, 8, 5.5),
    colors: ["#160838"],
    light: 0.5,
    outer: 0,
    painted: {},
  },
]

/** So soon after it was let go of it is as large as it stays. */
const HELD_STEPS = 12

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
  Record<Extract<ShotLook, ChampionLook>, (glow: string) => ShotView>
> = {
  ember(glow) {
    const view = shotGlass(ember, glow)
    return {
      view,
      draw(shot, age) {
        turnAhead(view, shot)
        const flicker = Math.sin(age * 0.9) * 0.12
        view.scale.set(SCALE * (1 + flicker), SCALE * (1 - flicker * 0.6))
      },
    }
  },
  note(glow) {
    const view = shotGlass(note, glow)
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
  star(glow) {
    const inner = shotGlass(star, glow)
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
  gust(glow) {
    const inner = shotGlass(gust, glow)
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
  drop(glow) {
    const view = shotGlass(drop, glow)
    return {
      view,
      draw(shot, age) {
        turnAhead(view, shot)
        const wobble = Math.sin(age * 0.45) * 0.09
        view.scale.set(SCALE * (1 + wobble), SCALE * (1 - wobble))
      },
    }
  },
  ball(glow) {
    const body = createPart(ball)
    const face = createPart(ballFace).view
    const under = glow === DANGER ? [createHot(ball)] : []
    const view = new Container({ children: [...under, body.view, face] })
    return {
      view: new Container({ children: [breaksInto(view, ball)] }),
      draw(shot, age) {
        body.flash(shot.isFriendly && age < 6)
        const way = Math.sign(shot.vx || 1)
        // It rolls, and is pressed flat where it bounces.
        const fast = Math.min(0.2, Math.abs(shot.vy) * 0.014)
        body.view.rotation = age * 0.09 * way
        face.rotation = shot.vy * 0.02 * way
        // It was a larger one that was held up.
        const big = SCALE * (1 + 0.35 * Math.max(0, 1 - age / HELD_STEPS))
        view.scale.set(big * way * (1.06 - fast), big * (0.96 + fast))
      },
    }
  },
}
