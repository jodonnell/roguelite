import { Container, Graphics } from "pixi.js"
import {
  BITE_STEPS,
  FULL_STEPS,
  LEAP_STEPS,
  WINDING_STEPS,
} from "@/src/sim/spells/secondBestTeeth"
import { clamp01, mix, smooth } from "../between"
import { line, wash } from "../glass/brush"
import type { Glass, Shape } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { soften } from "../glass/shapes"
import { INK } from "../look"
import { glowing, popIn, type SpellLook } from "./look"

/** Coral at most, as red is for danger. */
const GUM = "#e88a94"
const CREAM = "#fff1cf"
const WATER = ["#7fdcf5", "#c8f4ff"]

/** Wide in the middle and small at the ends. One was lost, and replaced in gold. */
const WIDTHS = [13, 16, 20, 20, 16, 13]
const GOLDEN = 4
/** One of them has never stood quite straight. */
const CROOKED = 1

/** Six teeth along a bow. `way` is 1 for those that hang, and -1 for the others. */
const teeth = (way: 1 | -1): Shape[] => {
  let from = -WIDTHS.reduce((sum, width) => sum + width, 0) / 2
  return WIDTHS.map((width, i) => {
    const middle = from + width / 2
    from += width
    // Those in the middle are longer.
    const long = (27 - Math.abs(middle) * 0.12) * (way > 0 ? 1 : 0.86)
    const root = way * (-31 + Math.abs(middle) * 0.1)
    const tip = root + way * long
    const half = width / 2 - 0.4
    const lean = i === CROOKED && way > 0 ? 3 : 0
    const isGold = i === GOLDEN && way > 0
    return {
      points: soften([
        middle - half,
        root,
        middle + half,
        root,
        middle + half + lean,
        tip - way * 6,
        middle + half * 0.5 + lean,
        tip,
        middle - half * 0.5 + lean,
        tip,
        middle - half + lean,
        tip - way * 6,
      ]),
      colors: [isGold ? "#ffc63a" : CREAM],
      light: isGold ? 1.2 : 1.4,
      outer: 3.6,
      painted: {
        deep: isGold ? "#a85a3a" : "#c89ab8",
        high: isGold ? "#fff2a8" : "#fffdf0",
        round: 7,
        relief: 0.7,
      },
    }
  })
}

/** The gums, as a bow over the teeth or under them. */
const gums = (way: 1 | -1): Shape => ({
  points: soften(
    [
      -54, -16, -57, -34, -40, -51, 0, -57, 40, -51, 57, -34, 54, -16, 38, -22,
      0, -25, -38, -22,
    ].map((value, i) => (i % 2 ? value * way : value)),
  ),
  colors: [GUM],
  light: 1.1,
  outer: 6.5,
  painted: {
    deep: "#8a2c78",
    high: "#ffdccb",
    round: 15,
    strokes: [
      wash(
        [-34, -46 * way, 0, -51 * way, 34, -46 * way],
        5,
        way > 0 ? 0.75 : 0.35,
        "light",
      ),
      ...[-27, -9, 10, 28].map((x) =>
        line([x, -28 * way, x * 1.04, -38 * way], 2.4, { strength: 0.6 }),
      ),
    ],
  },
})

/** Where they meet is 0, 0. */
const upper: Glass = [...teeth(1), gums(1)]
const lower: Glass = [...teeth(-1), gums(-1)]

/** The glass by the bed that they come from. Its foot is at 0, 0. */
const tumbler: Glass = [
  ...[-1, 1].map((side): Shape => ({
    points: [58, -120, 50, -122, 38, -8, 46, -6].map((value, i) =>
      i % 2 ? value : value * side,
    ),
    colors: [WATER[1]],
    light: 1.4,
    outer: 4.5,
    isSharp: true,
    painted: { deep: "#6a8ae0", high: "#ffffff", round: 5 },
  })),
  {
    points: [-47, -9, 47, -9, 43, 0, -43, 0],
    colors: [WATER[1]],
    light: 1.4,
    outer: 4.5,
    isSharp: true,
    painted: { deep: "#6a8ae0", high: "#ffffff", round: 5 },
  },
]

const small = (glass: Glass, down: number): Glass =>
  glass.map(({ points, outer = 4, painted, ...shape }) => ({
    ...shape,
    outer: outer * 0.72,
    points: points.map((value, i) => value * 0.7 + (i % 2 ? down : 0)),
    painted: {
      ...painted,
      round: (painted?.round ?? 6) * 0.7,
      strokes: painted?.strokes?.map((stroke) => ({
        ...stroke,
        points: stroke.points.map(
          (value, i) => value * 0.7 + (i % 2 ? down : 0),
        ),
        width: stroke.width.map((value) => value * 0.7),
      })),
    },
  }))
const emblem: Glass = [...small(lower, 8), ...small(upper, -6)]

/** They are painted twice as large as they are at first, as they grow. */
const SIZE = 0.5
/** The middle of them is so high over their feet, in the same measure. */
const MIDDLE = 46
const WIDE_OPEN = 28

/** How far the jaws are apart now. */
const gapeOf = (look: string, time: number): number => {
  if (look === "wound") return 5 + 5 * Math.sin(time * 1.9)
  if (look === "leap") {
    // They clatter on the way, and are wide open when they get there.
    const near = smooth((time / LEAP_STEPS - 0.35) / 0.5)
    return mix(9 + 9 * Math.sin(time * 1.5), WIDE_OPEN, near)
  }
  if (look === "bite") {
    return time < 2
      ? WIDE_OPEN * (1 - time / 2)
      : 5 * Math.abs(Math.sin((time / BITE_STEPS) * Math.PI * 2))
  }
  if (look === "full") {
    if (time < 3) return WIDE_OPEN * 1.3 * (1 - time / 3)
    // They chew, politely, and then beg your pardon.
    if (time < 22) return 7 * Math.abs(Math.sin((time - 3) * 0.5))
    return 24 * Math.sin(clamp01((time - 22) / 9) * Math.PI)
  }
  return 8 + 8 * Math.sin(time * 0.8)
}

export const secondBestTeeth: SpellLook = {
  emblem,
  colors: [CREAM, "#ffffff", GUM, "#ffc63a"],
  light: [1, 0.86, 0.8],
  pictures: [upper, lower, tumbler],
  create() {
    const top = glowing(upper, CREAM, 12)
    const bottom = glowing(lower, CREAM, 12)
    const throat = new Graphics()
    const jaws = new Container({ children: [throat, bottom, top] })
    const cup = createPart(tumbler).view
    const water = new Graphics()
    const view = new Container({ children: [water, jaws, cup] })
    let size = 1
    let last = 0
    return {
      view,
      draw({ look, reach, facing, vy }, time) {
        const isWound = look === "wound"
        // They swell with a start, a little more than they should.
        const gone = Math.max(0, time < last ? time : time - last)
        last = time
        size = mix(size, reach, 1 - 0.7 ** gone)
        const gape = gapeOf(look, time)
        const isShut = look === "bite" || look === "full"
        const snap = isShut ? 0.22 * Math.exp(-Math.max(0, time - 2) / 3) : 0
        const end = look === "full" ? smooth((FULL_STEPS - time) / 5) : 1
        const big = SIZE * size * Math.max(0.01, end)
        jaws.scale.set(big * (1 + snap), big * (1 - snap * 0.7))
        jaws.y = -MIDDLE * big
        jaws.x = isWound ? Math.sin(time * 2.3) * 2 : 0
        jaws.rotation =
          look === "leap"
            ? facing * mix(-0.35, 0.4, time / LEAP_STEPS)
            : look === "loose"
              ? facing * vy * 0.03
              : 0
        top.y = -gape
        bottom.y = gape
        top.rotation = Math.sin(time * 1.1) * 0.03
        throat
          .clear()
          .poly([
            -50,
            -34 - gape,
            50,
            -34 - gape,
            43,
            0,
            50,
            34 + gape,
            -50,
            34 + gape,
            -43,
            0,
          ])
          .fill({ color: "#3c1454" })
          .stroke({ color: INK, width: 5 })
        cup.visible = water.visible = isWound
        if (!isWound) return
        // It rattles more and more in its glass, until that is too small for it.
        const shaking = (time / WINDING_STEPS) ** 2
        const tilt = Math.sin(time * 1.7) * 0.16 * shaking
        const come = popIn(time, 8)
        cup.scale.set(0.86 * come)
        cup.rotation = tilt
        jaws.scale.set(SIZE * 0.9 * come)
        jaws.y = -38 - shaking * 18
        jaws.rotation = tilt
        water.clear()
        water.scale.set(0.86 * come)
        water.rotation = tilt
        const level = -98 + Math.sin(time * 0.9) * 3 * (1 + shaking)
        water
          .poly([-49, level, 49, level - Math.sin(time) * 5, 38, -8, -38, -8])
          .fill({ color: WATER[0], alpha: 0.6 })
        for (let i = 0; i < 5; i += 1) {
          const rise = (time / 24 + i * 0.37) % 1
          water
            .circle(
              -28 + i * 14,
              mix(-10, level - shaking * 40, rise),
              3 + (i % 3) * 1.6,
            )
            .fill({ color: WATER[1], alpha: 0.9 })
            .stroke({ color: INK, width: 1.6 })
        }
      },
    }
  },
}
