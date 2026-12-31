import { Container, Graphics } from "pixi.js"
import { disc, eyes } from "../foes/pieces"
import { strips } from "../glass/cuts"
import type { Glass, Shape } from "../glass/paintPart"
import { ellipse, limb } from "../glass/shapes"
import { createPart } from "../glass/part"
import { glowing, popIn, SCALE, type SpellLook } from "./look"

const ENAMEL = ["#ffe6ee", "#ffb8d2", "#fff6f8"]
const PINK = ["#ff6fae", "#ff9ac8"]
const GOLD = ["#ffcf4a", "#ffe08a"]
const WATER = ["#7fdcf5", "#b8f0ff"]

/** Its feet are at 0, 0. It rolls to the right on them, if it must. */
const tub: Glass = [
  {
    points: [-58, -14, -50, -14, -46, -4, -52, 0, -72, 0, -74, -6, -62, -8],
    colors: GOLD,
    light: 1.2,
    outer: 4,
  },
  {
    points: [58, -14, 50, -14, 46, -4, 52, 0, 72, 0, 74, -6, 62, -8],
    colors: GOLD,
    light: 1.2,
    outer: 4,
  },
  {
    points: [
      -84, -76, -82, -50, -70, -24, -48, -12, 48, -12, 70, -24, 82, -50, 84,
      -76,
    ],
    colors: [...PINK, ...ENAMEL],
    light: 1.12,
    cut: (x, y) =>
      y < -42
        ? Math.floor((x + 100) / 40) % 2
        : 2 + (strips(0.2, 46)(x, y) % 3),
  },
  {
    points: limb([-90, -80, -40, -78, 40, -78, 92, -84], [7, 6.5, 6.5, 8]),
    colors: ENAMEL,
    light: 1.35,
    outer: 4.5,
    cut: strips(0, 48),
  },
]
const foam: Glass = [
  disc(-58, -84, 15, 12, "#ffffff", { light: 1.5, outer: 3 }),
  disc(-34, -88, 13, 13, WATER[1], { light: 1.4, outer: 3 }),
  disc(56, -86, 17, 13, "#ffffff", { light: 1.5, outer: 3 }),
  disc(36, -84, 11, 10, WATER[0], { light: 1.4, outer: 3 }),
]
const cap = (y: number): Shape[] => [
  {
    points: [
      -28,
      y - 8,
      -30,
      y - 26,
      -14,
      y - 42,
      14,
      y - 42,
      30,
      y - 26,
      28,
      y - 8,
    ],
    colors: ["#ffd23a", "#ffe98a"],
    light: 1.25,
    outer: 4,
    cut: strips(0, 19),
  },
  {
    points: limb([-31, y - 7, 0, y - 11, 31, y - 7], [4.5, 5, 4.5]),
    colors: ["#ffffff"],
    light: 1.3,
    outer: 3,
  },
]
const face = (y: number): Shape => ({
  points: ellipse(0, y, 27, 24),
  colors: ["#7fc46a", "#5fae58"],
  light: 1.05,
  outer: 4,
  cut: (x) => (x < 4 ? 0 : 1),
})
const at = (y: number) =>
  [
    [-10, y],
    [11, y],
  ] as const
/** Whoever it belongs to, up to the nose. */
const bather: Glass = [
  face(0),
  ...cap(0),
  ...eyes({ at: at(2), size: 8 }, "tired"),
]
const shocked: Glass = [
  face(0),
  ...cap(0),
  ...eyes({ at: at(2), size: 9, isHarmless: true }, "wide"),
]

const small = (value: number) => value * 0.48
const emblem: Glass = [...shocked, ...foam, ...tub].map(
  ({ points, cut, outer = 5.5, ...shape }, i) => ({
    ...shape,
    outer: outer * 0.62,
    points: points.map((value, j) =>
      j % 2 ? small(value - (i < shocked.length ? 88 : 0)) + 38 : small(value),
    ),
    ...(cut && {
      cut: (x: number, y: number) =>
        cut(x / 0.48, (y - 38) / 0.48 + (i < shocked.length ? 88 : 0)),
    }),
  }),
)

const BUBBLES = 5
/** How much of a slope is seen in how it stands. */
const LEANS = 0.6

export const somebodysBathtub: SpellLook = {
  emblem,
  colors: [...ENAMEL, ...WATER, PINK[0]],
  light: [1, 0.75, 0.9],
  pictures: [tub, foam, bather, shocked],
  create() {
    const calm = createPart(bather).view
    const wide = createPart(shocked).view
    const head = new Container({ children: [calm, wide] })
    const bubbles = new Graphics()
    const shadow = new Graphics()
    const inner = new Container({
      children: [
        head,
        createPart(foam).view,
        glowing(tub, "#ff9ac8", 18),
        bubbles,
      ],
    })
    const view = new Container({ children: [shadow, inner] })
    let turn = 0
    let last = 0
    return {
      view,
      draw({ look, vx, y, way, isGrounded, tilt }, time) {
        const isFalling = look === "falling"
        const isSliding = Math.abs(vx) > 2
        shadow.clear()
        if (isFalling) {
          // Whoever stands there may look up.
          const near = Math.max(0, 1 - (way - y) / 460)
          shadow
            .ellipse(0, way - view.y, 66 * (0.5 + 0.5 * near), 9)
            .fill({ color: "#ffd9e6", alpha: 0.3 + 0.5 * near })
            .stroke({ color: "#2b2433", width: 3 })
        }
        calm.visible = !isFalling && !isSliding
        wide.visible = !calm.visible
        const landing = look === "standing" ? 1 - popIn(time, 12) : 0
        const shaking = isSliding ? Math.sin(time * 0.7) * 0.05 - vx * 0.004 : 0
        // It leans into a slope, but stays where it can be hit.
        const wanted = shaking - (isGrounded ? Math.atan(tilt) * LEANS : 0)
        turn += (wanted - turn) * Math.min(1, 0.3 * Math.max(0, time - last))
        last = time
        inner.rotation = isFalling ? Math.sin(time * 0.4) * 0.09 : turn
        inner.scale.set(
          SCALE * (1 + landing * 0.18),
          SCALE * (1 - landing * 0.3),
        )
        const bob = Math.sin(time * 0.05) * 5
        head.position.set(
          -8 - vx * 0.8,
          isFalling || isSliding ? -118 : -98 + bob,
        )
        head.rotation = -vx * 0.008
        bubbles.clear()
        for (let i = 0; i < BUBBLES; i += 1) {
          const rise = (time / 70 + i * 0.39) % 1
          const size =
            (4 + (i % 3) * 3) * Math.sin(Math.PI * Math.min(1, rise + 0.15))
          const x =
            -60 + i * 29 + Math.sin(time * 0.06 + i * 2) * 8 - vx * rise * 5
          bubbles
            .circle(x, -96 - rise * 74, Math.max(0.5, size))
            .fill({ color: WATER[i % 2], alpha: 0.75 })
            .stroke({ color: "#2b2433", width: 2 })
        }
      },
    }
  },
}
