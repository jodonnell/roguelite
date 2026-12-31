import { Container, Graphics } from "pixi.js"
import { ARM_HALF, GLOVE_HIGH, tipsOf } from "@/src/sim/traps/usher"
import { farOf, middleOf } from "@/src/sim/traps/trap"
import { along, line, ring, spot, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box as rect } from "../glass/shapes"
import {
  drawDanger,
  drawRope,
  panesIn,
  redHalo,
  type TrapLook,
  warningOf,
} from "./figure"

const LINEN = "#f3ecdc"
const LINEN_DEEP = "#6a5a9a"
const COAT = "#3c3a78"
const COAT_LIGHT = "#8a8ae0"
const GOLD = "#e8a834"

const FINGERS = [-52, -6, 40, 82]
const FOLDS = [-29, 17, 62]
/** One finger, from the knuckle down to its tip. */
const finger = (x: number, i: number) => {
  const half = i === 3 ? 18 : 21
  const tip = [-6, 0, -1, -14][i]
  return [
    x - half + 1,
    -38,
    x - half,
    tip - 16,
    x - half * 0.5,
    tip,
    x + half * 0.5,
    tip,
    x + half,
    tip - 16,
    x + half - 1,
    -38,
  ]
}
/** The back of a hand whose fingers hang down. Three seams are sewn on it. */
const glove: Glass = [
  {
    // The thumb, which stands off
    points: [
      -50, -62, -78, -50, -98, -30, -106, -12, -96, -4, -80, -10, -62, -26, -46,
      -34,
    ],
    colors: [LINEN],
    light: 0.95,
    outer: 6,
    painted: {
      deep: LINEN_DEEP,
      high: "#fffbe8",
      round: 14,
      strokes: [line([-98, -18, -88, -14, -78, -20], 3, { strength: 0.5 })],
    },
  },
  ...FINGERS.map((x, i) => ({
    points: finger(x, i),
    colors: [LINEN],
    light: 1,
    outer: 6,
    painted: {
      deep: LINEN_DEEP,
      high: "#fffbe8",
      round: 13,
      depth: 0.7,
      strokes: [
        line([x - 12, -24, x, -21, x + 12, -24], 3, { strength: 0.5 }),
        line([x - 9, -12, x, -10, x + 9, -12], 2.4, { strength: 0.35 }),
      ],
    },
  })),
  {
    points: [
      -78, -46, -70, -70, -42, -88, 0, -92, 48, -89, 84, -76, 101, -52, 100,
      -34, 84, -31, 62, -36, 40, -31, 17, -36, -6, -31, -29, -36, -52, -31, -72,
      -34,
    ],
    colors: [LINEN],
    light: 1,
    outer: 6,
    painted: {
      deep: LINEN_DEEP,
      high: "#fffbe8",
      round: 20,
      depth: 0.7,
      hatch: 0.1,
      strokes: [
        ...FOLDS.map((x) =>
          line([x * 0.9, -80, x * 0.96, -62, x, -44], 6, { strength: 0.75 }),
        ),
        wash([-60, -46, 0, -42, 84, -46], 6, 0.3),
      ],
    },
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
            spot(ring(x, y, 5).slice(0, 24), "#ffd060"),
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
        strokes: [spot(ring(12, -17, 6.5).slice(0, 24), GOLD)],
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
    points: ring(0, -26, 17, 15).slice(0, 24),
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

export const usher: TrapLook = {
  glasses: [glove, tassel],
  splinters: [LINEN, COAT_LIGHT, "#ffd060"],
  create(trap, ceiling) {
    const { box, plan } = trap
    const x = middleOf(box)
    const danger = new Graphics()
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
      view: new Container({ children: [pull, danger, seen, reaching] }),
      draw(now, at, time) {
        const warned = warningOf(now)
        const isDown = now.mood === "strike" || now.mood === "rest"
        const isFlat = warned > 0 || isDown
        // It lifts itself a little before it comes down, and then drums.
        const lift = isFlat ? 0 : Math.sin(time / 26) * 5
        const drum = Math.sin(time * 1.3) * warned * 3
        hand.position.set(
          x + drum,
          tipsOf(now, at) + lift - Math.sin(warned * Math.PI) * 20,
        )
        halo.alpha = now.mood === "strike" ? 1 : warned
        // Whoever dawdles is waved on first.
        const waves = isFlat ? 0 : 0.03 + Math.min(1, now.count / 14) * 0.1
        hand.rotation = Math.sin(time / (now.count > 0 ? 4 : 30)) * waves
        pull.rotation =
          Math.sin(time / 9) * (now.mood === "windup" ? 0.14 : 0.03)
        danger.clear()
        if (warned === 0) return
        const { left, right, bottom } = box
        const top = tipsOf(now, 0) + 10
        const outline = [left + 8, top, right - 8, top, right - 8, bottom - 3]
        drawDanger(
          danger,
          panesIn(left + 8, top, right - 8, bottom - 3, 56),
          warned,
          [...outline, left + 8, bottom - 3],
        )
      },
    }
  },
}
