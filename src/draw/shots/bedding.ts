import { Container } from "pixi.js"
import { line, spot, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { oval } from "../things/shapes"
import { SCALE, shotGlass, type ShotView } from "./shotView"

/* What a great bed is full of, and the honk of whoever sleeps in it. */

/** Plump in the middle, and with a tassel at each corner. */
const pillow: Glass = [
  ...[-1, 1].flatMap((side) =>
    [-1, 1].map((end) => ({
      points: limb(
        [side * 46, end * 38, side * 56, end * 46, side * 62, end * 56],
        [4, 7, 5],
      ),
      colors: ["#f0b83c"],
      light: 1.3,
      outer: 4,
      painted: { deep: "#8a3f2c", high: "#fff0a0", round: 6 },
    })),
  ),
  {
    points: [
      -52, -44, -26, -33, 0, -38, 26, -33, 52, -44, 43, -20, 49, 0, 43, 20, 52,
      44, 26, 33, 0, 38, -26, 33, -52, 44, -43, 20, -49, 0, -43, -20,
    ],
    colors: ["#eed8e4"],
    light: 1.3,
    outer: 6,
    painted: {
      deep: "#7a5ac0",
      high: "#fffbf0",
      round: 30,
      strokes: [
        // Everything in it is held by one button.
        ...[
          [-34, -28],
          [34, -28],
          [-34, 28],
          [34, 28],
        ].map(([x, y]) =>
          line([x * 0.25, y * 0.25, x * 0.6, y * 0.5, x, y], 3, {
            strength: 0.6,
          }),
        ),
        wash([-2, 2, 2, 2], 22, 0.5),
        spot(oval(0, 0, 7), "#e8a020"),
      ],
    },
  },
]

/** A mothball, as large as a head, and pressed by hand. */
const mothball: Glass = [
  {
    points: oval(0, 0, 41),
    colors: ["#e4dcff"],
    light: 1.3,
    outer: 6.5,
    painted: {
      deep: "#7a68c8",
      high: "#ffffff",
      round: 22,
      strokes: [
        ...[-20, 0, 20].map((y) =>
          line([-34, y - 5, 0, y + 5, 34, y - 5], 3, {
            paint: "#8a78d0",
            strength: 0.55,
          }),
        ),
        spot(oval(-15, -18, 8, 6), "#ffffff"),
      ],
    },
  },
]

/** One honk: it opens to the right, as a mouth does. */
const honk: Glass = [
  [-34, 22],
  [-6, 38],
  [24, 54],
].map(([x, r], i) => {
  const bow = [
    x - r * 0.35,
    -r,
    x + r * 0.42,
    -r * 0.55,
    x + r * 0.62,
    0,
    x + r * 0.42,
    r * 0.55,
    x - r * 0.35,
    r,
  ]
  return {
    points: limb(bow, [3, 9, 11, 9, 3]),
    colors: [["#ffe07a", "#ffc03a", "#f8a02e"][i]],
    light: 1.5,
    outer: 4.5,
    painted: {
      deep: "#c0501e",
      high: "#fffbd4",
      round: 10,
      strokes: [line(bow, 5, { paint: "#fff6c0" })],
    },
  }
})

export const beddingShotGlass = [pillow, mothball, honk]

export const beddingShots = {
  pillow(glow) {
    const view = shotGlass(pillow, glow)
    const [under, , core] = view.children
    return {
      view,
      draw(shot, age) {
        // One that lies there is no danger, and breathes.
        under.visible = !shot.isDown
        if (core) core.visible = !shot.isDown
        if (shot.isDown) {
          const breath = Math.sin(age * 0.09 + shot.x) * 0.03
          view.rotation = 0
          view.scale.set(SCALE * (1.1 - breath), SCALE * (0.82 + breath))
          return
        }
        // The faster it falls, the longer it gets.
        const long = Math.min(0.16, shot.vy * 0.009)
        const wobble = Math.sin(age * 0.45) * 0.05
        view.rotation = Math.sin(shot.x + age * 0.12) * 0.16
        view.scale.set(SCALE * (1 - long + wobble), SCALE * (1 + long - wobble))
      },
    }
  },
  mothball(glow) {
    const view = shotGlass(mothball, glow)
    return {
      view,
      draw(shot, age) {
        view.rotation = age * (shot.vx === 0 ? 0.05 : Math.sign(shot.vx) * 0.13)
        view.scale.set(SCALE)
      },
    }
  },
  honk(glow) {
    const inner = shotGlass(honk, glow)
    const view = new Container({ children: [inner] })
    return {
      view,
      draw(shot, age) {
        const swell = Math.min(1, 0.5 + age / 12) + Math.sin(age * 0.7) * 0.07
        inner.scale.set(
          SCALE * Math.sign(shot.vx) * swell,
          SCALE * (2 - swell) * Math.min(1, 0.4 + age / 8),
        )
      },
    }
  },
} satisfies Record<string, (glow: string) => ShotView>
