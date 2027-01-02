import { Container, Graphics } from "pixi.js"
import { ARM_HALF, GLOVE_HIGH, tipsOf } from "@/src/sim/traps/usher"
import { farOf, middleOf } from "@/src/sim/traps/trap"
import { along, line, round, spot, type Stroke } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box as rect } from "../glass/shapes"
import { drawRope, redHalo, type TrapLook, warningOf } from "./figure"
import { drawShadow, drawCrumbs } from "../danger/tells"

const LINEN = "#f3ecdc"
const LINEN_DEEP = "#6a5a9a"
const COAT = "#3c3a78"
const COAT_LIGHT = "#8a8ae0"
const GOLD = "#e8a834"

/** Each finger: where it comes out of the palm, its tip, and half its width. */
const FINGERS = [
  [-40, -58, -64, -4, 14],
  [-13, -54, -20, 0, 15],
  [17, -54, 28, 0, 15],
  [44, -58, 76, -6, 14],
] as const
const THUMB = [-40, -72, -96, -34, 14] as const
const FOLDS = [-26, 2, 30]
const paintedLinen = (round: number, strokes: readonly Stroke[]) => ({
  deep: LINEN_DEEP,
  high: "#fffbe8",
  round,
  depth: 0.7,
  strokes: [...strokes],
})
/** One finger of a glove, which gets a little wider up to its round tip. */
const finger = ([x, y, tipX, tipY, half]: readonly number[]) => {
  const long = Math.hypot(tipX - x, tipY - y)
  const [alongX, alongY] = [(tipX - x) / long, (tipY - y) / long]
  /** So far along it, and so far to its side. */
  const at = (far: number, aside: number) => [
    x + alongX * far - alongY * aside,
    y + alongY * far + alongX * aside,
  ]
  const crease = (far: number, strength: number) =>
    line(
      [at(far, -half * 0.6), at(far + 3, 0), at(far, half * 0.6)].flat(),
      3,
      { strength },
    )
  return {
    points: [
      at(-8, half - 3),
      at(long - 15, half),
      at(long - 5, half * 0.8),
      at(long, half * 0.3),
      at(long, -half * 0.3),
      at(long - 5, -half * 0.8),
      at(long - 15, -half),
      at(-8, 3 - half),
    ].flat(),
    colors: [LINEN],
    light: 1,
    outer: 6,
    painted: paintedLinen(12, [
      crease(long * 0.42, 0.55),
      crease(long * 0.7, 0.4),
    ]),
  }
}
/** The back of a hand with its fingers spread, as if to stop somebody. */
const glove: Glass = [
  finger(THUMB),
  ...FINGERS.map(finger),
  {
    points: [
      -54, -56, -56, -70, -46, -86, -26, -92, 34, -92, 52, -86, 60, -70, 56,
      -56, 44, -49, 30, -47, 16, -43, 2, -47, -13, -43, -27, -47, -40, -50,
    ],
    colors: [LINEN],
    light: 1,
    outer: 6,
    painted: paintedLinen(
      20,
      FOLDS.map((x) =>
        line([x * 0.8, -80, x * 0.95, -68, x * 1.1, -56], 5, {
          strength: 0.75,
        }),
      ),
    ),
  },
]

const CUFF = 34
const sleeves = new Map<number, Glass>()
/** An arm in a tailcoat, up from the wrist at 0. */
const sleeve = (high: number): Glass => {
  const known = sleeves.get(high)
  if (known) return known
  const buttons = Math.max(1, Math.floor((high - 60) / 92))
  const made: Glass = [
    {
      points: rect(-ARM_HALF + 2, -high, ARM_HALF * 2 - 4, high - 16),
      colors: [COAT, "#43418a"],
      isSharp: true,
      light: 0.72,
      outer: 5.5,
      cut: (_, y) => Math.floor((y + high * 2) / 130),
      painted: {
        deep: "#1c1648",
        high: COAT_LIGHT,
        round: 16,
        depth: 0.8,
        hatch: 0.12,
        grain: Math.PI / 2,
        strokes: [
          line([-9, -high, -11, -high / 2, -9, -20], 4, { strength: 0.6 }),
          ...along([13, -30, 13, -high], buttons, (x, y) =>
            spot(round(x, y, 5), "#ffd060"),
          ),
        ],
      },
    },
    {
      points: rect(-ARM_HALF - 3, -CUFF, ARM_HALF * 2 + 6, CUFF),
      colors: [LINEN],
      isSharp: true,
      light: 0.9,
      outer: 5,
      painted: {
        deep: LINEN_DEEP,
        high: "#fffbe8",
        round: 12,
        strokes: [spot(round(12, -17, 6.5), GOLD)],
      },
    },
  ]
  sleeves.set(high, made)
  return made
}

/** What hangs on the bell pull. */
const tassel: Glass = [
  {
    points: [-15, -14, 15, -14, 25, 40, 12, 36, 0, 43, -12, 36, -25, 40],
    colors: ["#3f9a9a"],
    light: 0.95,
    outer: 5,
    painted: {
      deep: "#1a3a72",
      high: "#b0f0d8",
      round: 14,
      strokes: [-14, -5, 5, 14].map((x) =>
        line([x * 0.6, -8, x, 14, x * 1.2, 34], 3, { strength: 0.7 }),
      ),
    },
  },
  {
    points: round(0, -26, 17, 15),
    colors: [GOLD],
    light: 1.15,
    outer: 5,
    painted: {
      deep: "#8a3a5a",
      high: "#fff0a0",
      round: 12,
      strokes: [line([-14, -22, 0, -17, 14, -22], 3)],
    },
  },
]

const CRUMBS = [LINEN, "#b8b0c8"]

export const usher: TrapLook = {
  glasses: [glove, tassel],
  splinters: [LINEN, COAT_LIGHT, "#ffd060"],
  create(trap, ceiling) {
    const { box, plan } = trap
    const x = middleOf(box)
    const shadow = new Graphics()
    const arm = createPart(sleeve(box.bottom - box.top)).view
    arm.y = -GLOVE_HIGH + 22
    const halo = redHalo(glove)
    const hand = new Container({
      children: [arm, halo, createPart(glove).view],
    })
    hand.scale.x = plan.way ?? 1
    // What of the arm is still up in the ceiling isn't seen.
    const seen = new Graphics()
      .rect(box.left - 30, box.top - 4, 300, box.bottom - box.top + 40)
      .fill("white")
    const reaching = new Container({ children: [hand], mask: seen })
    const pull = new Container()
    if (plan.far) {
      const at = farOf(trap)
      const rope = new Graphics()
      drawRope(rope, 0, ceiling(at.x, at.y) - at.y, -36)
      pull.addChild(rope, createPart(tassel).view)
      pull.position.set(at.x, at.y)
    }
    return {
      view: new Container({ children: [pull, shadow, seen, reaching] }),
      draw(now, at, time) {
        const warned = warningOf(now)
        const isDown = now.mood === "strike" || now.mood === "rest"
        const isFlat = warned > 0 || isDown
        // It lifts itself a little before it comes down, and then drums.
        const lift = isFlat ? 0 : Math.sin(time / 26) * 5
        const drum = Math.sin(time * 1.3) * warned * 6
        hand.position.set(
          x + drum,
          tipsOf(now, at) + lift - Math.sin(warned * Math.PI) * 30,
        )
        halo.alpha = now.mood === "strike" ? 1 : warned
        // Whoever dawdles is waved on first.
        const waves = isFlat ? 0 : 0.03 + Math.min(1, now.count / 14) * 0.1
        hand.rotation = Math.sin(time / (now.count > 0 ? 4 : 30)) * waves
        pull.rotation =
          Math.sin(time / 9) * (now.mood === "windup" ? 0.14 : 0.03)
        shadow.clear()
        // Its shadow is there as soon as it thinks of it, and grows as it makes up its mind.
        const thinks = isFlat ? 0 : Math.min(1, now.count / 20) * 0.2
        drawShadow(
          shadow,
          { left: box.left + 8, right: box.right - 8, bottom: box.bottom },
          now.mood === "strike" ? 1 : Math.max(thinks, warned),
        )
        if (warned > 0)
          drawCrumbs(
            shadow,
            { ...box, top: box.top + 30 },
            warned,
            time,
            CRUMBS,
          )
      },
    }
  },
}
