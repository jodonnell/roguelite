import { Container, Graphics } from "pixi.js"
import { CELL } from "@/src/sim/grid"
import {
  BEAM,
  feetOf,
  gapsOf,
  GOOD_LINES,
  HIGH,
  leftOf,
  LETTER,
  letterAt,
  WORD,
} from "@/src/sim/traps/lastword"
import { farOf } from "@/src/sim/traps/trap"
import { mix } from "../between"
import { line, round, spot, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box as rect } from "../glass/shapes"
import {
  drawDanger,
  drawRope,
  RED,
  type TrapLook,
  WARM,
  warningOf,
} from "./figure"

const INK_BLUE = "#4a5cb4"
const BRASS = "#d8a444"
const PALE = "#efe6d2"
const PLUM = "#6a4a86"

const px = (points: readonly number[]) => points.map((value) => value * CELL)

/** The letters, from their left and their feet, as the rules have them. */
const H = px([
  0, 0, 0, -6.5, 1.6, -6.5, 1.6, -4.2, 4.4, -4.2, 4.4, -6.5, 6, -6.5, 6, 0, 4.4,
  0, 4.4, -2.9, 1.6, -2.9, 1.6, 0,
])
const U = px([
  0, 0, 0, -6.5, 1.6, -6.5, 1.6, -1.5, 4.4, -1.5, 4.4, -6.5, 6, -6.5, 6, 0,
])
const S = px([
  0, 0, 6, 0, 6, -4, 1.6, -4, 1.6, -5, 6, -5, 6, -6.5, 0, -6.5, 0, -2.5, 4.4,
  -2.5, 4.4, -1.5, 0, -1.5,
])

const OUTLINES = [H, U, S, H]

/** A block of pear wood, dipped in ink for longer than anybody remembers. */
const block = (points: readonly number[], cuts: readonly number[]): Glass => [
  {
    points: [...points],
    colors: [INK_BLUE, "#5266c0", "#4454a8"],
    isSharp: true,
    light: 0.98,
    outer: 7,
    inner: 3,
    cut: (_, y) => cuts.filter((high) => -y / CELL > high).length,
    painted: {
      deep: "#241a5e",
      high: "#c0d0ff",
      round: 17,
      depth: 0.75,
      hatch: 0.08,
      grain: Math.PI / 2,
      strokes: [
        // Its grain, and where the ink has run and dried.
        ...[0.45, 0.95, 4.95, 5.5].map((x, i) =>
          line(px([x, -0.6, x + 0.12, -2.6 - (i % 2), x - 0.04, -5.9]), 4, {
            strength: 0.42,
          }),
        ),
        wash(px([0.3, -0.3, 3, -0.24, 5.7, -0.3]), 22, 0.4),
      ],
    },
  },
]
const LETTERS = [
  block(H, [2.9, 4.2]),
  block(U, [1.5, 4.4]),
  block(S, [1.5, 2.5, 4, 5]),
  block(H, [2.9, 4.2]),
]

const WIDE = (letterAt(WORD.length - 1) + LETTER) * CELL
const lampX = (i: number) => WIDE / 2 + (i - (GOOD_LINES - 1) / 2) * 92
/** The beam that holds the letters, with a dark lamp for each line. */
const beam: Glass = [
  {
    points: rect(-8, -BEAM * CELL, WIDE + 16, BEAM * CELL + 4),
    colors: [BRASS, "#c8943c", "#e0b050"],
    isSharp: true,
    light: 0.8,
    outer: 6,
    cut: (x) => Math.floor(x / 226),
    painted: {
      deep: "#6a3450",
      high: "#fff0a8",
      round: 12,
      depth: 0.8,
      strokes: Array.from({ length: 14 }, (_, i) =>
        spot(round(40 + i * 110, -18, 5), "#6a3450"),
      ),
    },
  },
]
const lampOf = (color: string, light: number): Glass => [
  {
    points: round(0, 0, 21),
    colors: [color],
    light,
    outer: 5,
    painted: { deep: "#4a2a5a", high: "#ffe890", round: 12 },
  },
]
const darkLamp = lampOf("#4a4068", 0.6)
const goldLamp = lampOf("#ffb428", 1.1)

const SCREW_HIGH = 8.6 * CELL
/** One of the two screws that it goes up and down on. */
const screw: Glass = [
  {
    points: rect(-22, -SCREW_HIGH, 44, SCREW_HIGH),
    colors: [PLUM, "#745292"],
    isSharp: true,
    light: 0.7,
    outer: 5.5,
    cut: (_, y) => Math.floor(-y / 130),
    painted: {
      deep: "#2a1c50",
      high: "#d0b0f0",
      round: 16,
      strokes: Array.from({ length: 17 }, (_, i) =>
        line([-20, -i * 30 - 6, 0, -i * 30 - 12, 20, -i * 30 - 26], 5, {
          strength: 0.7,
        }),
      ),
    },
  },
]

/** The lever stands on a foot of iron, and has a grip of bone. */
const arm: Glass = [
  {
    points: [-7, 6, -5, -82, 5, -82, 7, 6],
    colors: [BRASS],
    isSharp: true,
    light: 0.95,
    outer: 5,
    painted: { deep: "#7a3a50", high: "#fff0a8", round: 6 },
  },
  {
    points: round(0, -90, 19, 21),
    colors: [PALE],
    light: 1.1,
    outer: 5,
    painted: {
      deep: "#6a5a9a",
      high: "#fffbe8",
      round: 13,
      strokes: [line([-10, -80, 0, -76, 10, -80], 3)],
    },
  },
]
const foot: Glass = [
  {
    points: [-34, 62, -28, 30, -16, 4, 0, -5, 16, 4, 28, 30, 34, 62],
    colors: [PLUM],
    light: 0.85,
    outer: 5.5,
    painted: {
      deep: "#2a1c50",
      high: "#d0b0f0",
      round: 14,
      strokes: [spot(round(0, 20, 8), BRASS)],
    },
  },
]

/** What lies under each letter as it comes down: all but the openings of the H. */
const sweptBy = (i: number, left: number, top: number, floor: number) => {
  const x = left + letterAt(i) * CELL
  const isOpen = WORD[i] === WORD[0]
  const [far, from, to] = [6, 1.6, 4.4].map((cells) => x + cells * CELL)
  const outside = [x, floor, x, top, far, top, far, floor]
  if (!isOpen) return outside
  const roof = floor - 2.9 * CELL
  return outside.concat([to, floor, to, roof, from, roof, from, floor])
}
/** Leads across what is swept, so that it is glass too. */
const panesUnder = (i: number, left: number, top: number, floor: number) => {
  const x = left + letterAt(i) * CELL
  const isOpen = WORD[i] === WORD[0]
  return [
    [0, 1.6, floor],
    [1.6, 4.4, isOpen ? floor - 2.9 * CELL : floor],
    [4.4, 6, floor],
  ].map(([from, to, end]) => {
    const [a, b] = [x + from * CELL, x + to * CELL]
    return [a, top, b, top, b, end, a, end]
  })
}

/**
 * As it hangs there it holds nobody, and isn't to be taken for a floor or a wall: so the
 * beam and the letters step back, and have the rim of what hurts. Both grow with the
 * warning, until it comes down in its full color.
 */
const HANGS = { light: [0.4, 0.42, 0.56], rim: 0.34 }
const tintAt = (part: number) =>
  HANGS.light.reduce(
    (tint, dark) => tint * 256 + Math.round(255 * mix(dark, 1, part)),
    0,
  )

/** How dark the ink of a line is on the paper, and how fast it dries. */
const WET = 0.62
const DRY = 0.26

export const lastword: TrapLook = {
  glasses: [
    LETTERS[0],
    LETTERS[1],
    LETTERS[2],
    beam,
    screw,
    arm,
    foot,
    goldLamp,
    darkLamp,
  ],
  splinters: [INK_BLUE, PALE, "#8fa0e8"],
  create(trap, ceiling) {
    const { box, plan } = trap
    const printed = new Graphics()
    const danger = new Graphics()
    // Only its edge glows, as inside of an H it is safe.
    const halo = new Graphics()
    for (const [i, outline] of OUTLINES.entries()) {
      const x = letterAt(i) * CELL
      const points = outline.map((value, n) => (n % 2 ? value : value + x))
      for (const [width, alpha] of [
        [30, 0.3],
        [20, 0.8],
      ]) {
        halo.poly(points).stroke({ color: "#ff3a1e", width, alpha })
      }
    }
    const letters = LETTERS.map((glass, i) => {
      const { view } = createPart(glass)
      view.x = letterAt(i) * CELL
      return view
    })
    const top = createPart(beam).view
    top.y = -HIGH * CELL
    const lamps = Array.from({ length: GOOD_LINES }, (_, i) => {
      const [dark, gold] = [darkLamp, goldLamp].map((glass) => {
        const { view } = createPart(glass)
        view.position.set(lampX(i), -(HIGH + BEAM / 2) * CELL)
        return view
      })
      return { dark, gold }
    })
    const screws = [3.4, 21.8].map((x) => {
      const { view } = createPart(screw)
      view.position.set(x * CELL, -(HIGH + BEAM) * CELL + 6)
      return view
    })
    const word = new Container({
      children: [
        ...screws,
        halo,
        ...letters,
        top,
        ...lamps.flatMap(({ dark, gold }) => [dark, gold]),
      ],
    })
    const seen = new Graphics()
      .rect(
        box.left - 80,
        box.top,
        box.right - box.left + 160,
        box.bottom - box.top + 20,
      )
      .fill("white")
    const press = new Container({ children: [seen, word], mask: seen })
    const lever = new Container()
    const handle = createPart(arm).view
    if (plan.far) {
      const at = farOf(trap)
      // What it pulls at goes up behind it, to the screws.
      const rope = new Graphics()
      const y = box.bottom - 62
      drawRope(rope, 0, ceiling(at.x, y - CELL) - y, 0)
      rope.tint = "#77709c"
      lever.addChild(rope, handle, createPart(foot).view)
      lever.position.set(at.x, y)
    }
    let pulled = -0.5
    let shown = trap.order.length
    /** Where the last line was printed, how wet it is, and whether it was a good one. */
    let ink = { left: 0, wet: 0, isGood: false }
    let wasDown = false
    let warned = 0
    return {
      view: new Container({ children: [printed, danger, press, lever] }),
      draw(now, at, time) {
        warned = warningOf(now)
        const isDown = now.mood === "strike" && at === 1
        if (isDown && !wasDown) {
          ink = {
            left: leftOf(now),
            wet: 1,
            isGood: now.order.length > shown,
          }
          shown = now.order.length
        }
        wasDown = isDown
        ink.wet = Math.max(0, ink.wet - 0.006)
        printed.clear()
        if (ink.left > 0) {
          const color = ink.isGood ? "#ffc848" : "#2c3278"
          const alpha = DRY + (WET - DRY) * ink.wet
          for (const [i, outline] of OUTLINES.entries()) {
            const x = ink.left + letterAt(i) * CELL
            printed
              .poly(
                outline.map((value, n) =>
                  n % 2 ? value + box.bottom - 3 : value + x,
                ),
              )
              .fill({ color, alpha })
          }
        }
        // It draws itself up before it speaks, and trembles with what it has to say.
        const lift = Math.sin(Math.min(1, warned * 1.5) * Math.PI * 0.5) * 22
        const shiver = warned > 0.55 ? Math.sin(time * 1.9) * warned * 3 : 0
        const left = leftOf(now)
        const feet = feetOf(now, at)
        word.position.set(left + shiver, feet - (warned > 0 ? lift : 0))
        const isHot = now.mood === "strike"
        halo.alpha = isHot ? 1 : Math.max(HANGS.rim, warned)
        const tint = tintAt(isHot ? 1 : warned)
        for (const part of [...letters, top, ...screws]) part.tint = tint
        lamps.forEach(({ gold }, i) => {
          const isLit = i < now.order.length
          gold.alpha += ((isLit ? 1 : 0) - gold.alpha) * 0.2
          gold.scale.set(isLit ? 1 + 0.05 * Math.sin(time / 14 + i) : 1)
        })
        const isPulled = now.mood !== "idle"
        pulled += ((isPulled ? 0.6 : -0.5) - pulled) * 0.3
        handle.rotation = pulled
        danger.clear()
        if (warned === 0) return
        const from = feet - lift
        for (const i of WORD.keys()) {
          drawDanger(
            danger,
            panesUnder(i, left, from, box.bottom - 2),
            warned,
            sweptBy(i, left, from, box.bottom - 2),
          )
        }
        // The way in: a small arch of light, on the floor of each opening.
        for (const gap of gapsOf(now)) {
          const middle = (gap.left + gap.right) / 2
          danger
            .ellipse(middle, gap.bottom - 4, 58 + 6 * Math.sin(time / 6), 7)
            .fill({ color: "#fff0b8", alpha: 0.4 + 0.4 * warned })
        }
      },
      lights: () => [
        ...(warned > 0
          ? [0.2, 0.5, 0.8].map((part) => ({
              x: box.left + part * (box.right - box.left),
              y: box.bottom - 200,
              reach: 380,
              color: RED,
              strength: warned * 0.7,
            }))
          : []),
        ...(shown > 0
          ? [
              {
                x: word.x + WIDE / 2,
                y: word.y - HIGH * CELL,
                reach: 200 + shown * 60,
                color: WARM,
                strength: 0.6,
              },
            ]
          : []),
      ],
    }
  },
}
