import { Container, Graphics } from "pixi.js"
import { clamp } from "@/src/sim/between"
import { CELL } from "@/src/sim/grid"
import { SLATE, slatesOf } from "@/src/sim/traps/snore"
import { farOf, type Trap } from "@/src/sim/traps/trap"
import { between, line, ring, wash } from "../glass/brush"
import type { Glass, Shape } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { createKite, kiteGlasses } from "./kite"
import {
  drawDanger,
  panesIn,
  redHalo,
  type TrapLook,
  warningOf,
} from "./figure"

const SKIN = "#9ab8dc"
const DEEP = "#45458f"
const HIGH = "#fbf3d8"
const MIST = "#c8d8ea"
const PLUM = "#80508c"
const GOLD = "#e8b040"

/*
 * The north wind, who has lain down: a great head from the side, that looks to the
 * right. 0, 0 is the tip of his nose.
 */

const curl = (
  x: number,
  y: number,
  size: number,
  way: 1 | -1,
  light = 0.86,
): Shape => ({
  points: ring(x, y, size, size * 0.82).slice(0, 24),
  colors: [MIST],
  light,
  outer: 5.5,
  painted: {
    deep: "#5a62a8",
    high: "#fffbe8",
    round: size * 0.7,
    depth: 0.7,
    strokes: [
      line(
        Array.from({ length: 11 }, (_, i) => i * 0.62).flatMap((turn) => [
          x + way * Math.cos(turn) * size * (0.78 - turn * 0.1),
          y + Math.sin(turn) * size * (0.64 - turn * 0.08),
        ]),
        6,
        { strength: 0.55 },
      ),
    ],
  },
})

const head: Glass = [
  // What he lies on: the back of his hair
  curl(-372, 86, 74, -1, 0.74),
  curl(-338, 176, 82, -1, 0.74),
  curl(-250, 224, 78, -1, 0.78),
  {
    points: [
      -330, -120, -250, -196, -150, -206, -78, -170, -52, -112, -56, -74, -30,
      -44, 8, -24, 24, 2, 6, 28, -34, 34, -44, 48, -40, 74, -46, 118, -72, 168,
      -140, 214, -240, 206, -322, 140, -352, 20,
    ],
    colors: [SKIN],
    light: 0.96,
    outer: 7,
    painted: {
      deep: DEEP,
      high: HIGH,
      round: 74,
      depth: 0.75,
      hatch: 0.1,
      strokes: [
        wash([-120, -96, -84, -84, -58, -60], 26, 0.45),
        // The wing of his nose, and the fold from there to his mouth
        line([-34, 30, -56, 26, -62, 6, -48, -8], 7),
        line([-70, 26, -92, 52, -96, 84], 6, { strength: 0.6 }),
        // The wrinkles on his brow are the weather of last year.
        ...between(
          [-210, -150, -150, -166, -96, -148],
          [-206, -112, -158, -126, -108, -114],
          3,
          (points) => line(points, 5, { strength: 0.45 }),
        ),
        line([-280, 10, -300, 34, -286, 62, -262, 58], 8, { strength: 0.7 }),
        line([-276, 28, -284, 40, -274, 52], 5, { strength: 0.6 }),
        wash([-14, -22, 8, -6, 10, 6], 12, 0.6, "light"),
      ],
    },
  },
  // His beard goes down over the edge.
  curl(-196, 252, 62, -1, 0.9),
  curl(-92, 246, 58, 1, 0.95),
  curl(-142, 286, 52, 1, 0.9),
]

/** A shut eye: a heavy lid, and the dark bow of its lashes. */
const lid: Glass = [
  {
    points: [-46, 4, -30, -26, 4, -32, 34, -14, 42, 6, 14, 20, -22, 20],
    colors: ["#92aed6"],
    light: 0.95,
    outer: 0,
    painted: { deep: "#4a4490", high: "#e8ecf0", round: 22, relief: 0.7 },
  },
  {
    points: [
      -50, 0, -28, 17, 0, 22, 28, 15, 48, -2, 44, 10, 50, 20, 34, 19, 34, 32,
      20, 25, 14, 38, 2, 29, -8, 39, -16, 28, -30, 34, -30, 22, -44, 14,
    ],
    colors: ["#2c2460"],
    isSharp: true,
    light: 0.6,
    outer: 0,
    painted: {},
  },
]
const brow: Glass = [
  {
    points: [
      -62, 10, -40, -16, 0, -26, 42, -16, 62, 6, 36, 2, 20, 12, -4, 0, -24, 12,
    ],
    colors: ["#e4e8e4"],
    light: 1.05,
    outer: 5.5,
    painted: {
      deep: "#6a70b0",
      high: "#fffbe8",
      round: 14,
      strokes: between([-40, 6, -30, -12], [40, 0, 34, -12], 5, (points) =>
        line(points, 4, { strength: 0.6 }),
      ),
    },
  },
]
/** The cheek fills with all the air there is. */
const cheek: Glass = [
  {
    points: ring(0, 0, 66, 58).slice(0, 24),
    colors: ["#a4bce0"],
    light: 1,
    outer: 0,
    painted: {
      deep: "#6a62b0",
      high: HIGH,
      round: 46,
      depth: 0.55,
      strokes: [
        wash([-20, 14, 4, 24, 28, 12], 30, 0.45, "#c890b8"),
        // The fold behind it, and no line before it
        line([-40, -40, -61, -14, -60, 18, -36, 44], 6, { strength: 0.75 }),
      ],
    },
  },
]
/** His lips from the side: they purse, and what is between them is dark. */
const lips: Glass = [
  {
    // The upper one, and the lower one, with the dark between them
    points: [-18, -8, 6, -14, 28, -8, 30, 8, 6, 14, -18, 8],
    colors: ["#1e1444"],
    light: 0.5,
    outer: 0,
    painted: {},
  },
  ...[-1, 1].map((side) => ({
    points: [
      -26,
      side * 8,
      -6,
      side * 11,
      18,
      side * 7,
      34,
      side * 10,
      32,
      side * 24,
      12,
      side * 29,
      -12,
      side * 22,
    ],
    colors: ["#b094c0"],
    light: 1,
    outer: 3.6,
    painted: { deep: "#5a3a80", high: "#f8dce0", round: 10 },
  })),
]
/** A nightcap, as anybody would wear up here. */
const cap: Glass = [
  {
    points: [
      -96, 34, -90, -40, -132, -92, -196, -106, -238, -72, -262, -8, -286, 20,
      -262, -110, -196, -164, -104, -166, -10, -116, 72, -50, 128, 10, 96, 46,
      0, 24,
    ],
    colors: [PLUM, "#8c5a96"],
    light: 0.85,
    outer: 6.5,
    cut: (x, y) => Math.floor((x * 0.8 - y * 0.6 + 900) / 84),
    painted: {
      deep: "#2c1c5c",
      high: "#e8b0c8",
      round: 34,
      depth: 0.8,
      strokes: [
        line([-86, -46, -110, -110, -170, -138], 7, { strength: 0.6 }),
        wash([-30, -84, 34, -48, 82, -8], 18, 0.35, "light"),
      ],
    },
  },
  {
    points: [
      -118, 44, -104, 6, -60, 0, 10, 0, 90, 14, 142, 32, 138, 66, 60, 50, -20,
      42, -84, 54,
    ],
    colors: ["#e8e0cc"],
    light: 1,
    outer: 6,
    painted: {
      deep: "#7a68a8",
      high: "#fffbe8",
      round: 18,
      strokes: between([-88, 10, -86, 46], [118, 34, 116, 58], 9, (points) =>
        line(points, 4, { strength: 0.45 }),
      ),
    },
  },
]
const tassel: Glass = [
  {
    points: [-14, 4, 14, 4, 27, 52, 10, 48, 0, 56, -10, 48, -27, 52],
    colors: [GOLD],
    light: 1.05,
    outer: 5,
    painted: {
      deep: "#8a3a5a",
      high: "#fff0a0",
      round: 13,
      strokes: [-8, 0, 8].map((x) => line([x, 12, x * 1.5, 44], 3.4)),
    },
  },
]

const slate: Glass = [
  {
    points: [
      -SLATE.half,
      -8,
      -SLATE.half + 8,
      -SLATE.high,
      SLATE.half - 6,
      -SLATE.high + 1,
      SLATE.half,
      -3,
      SLATE.half - 4,
      SLATE.high,
      -SLATE.half + 5,
      SLATE.high,
    ],
    colors: ["#8fb4c4", "#a4c8d0"],
    isSharp: true,
    light: 1.15,
    outer: 5,
    cut: (x, y) => (x + y * 0.6 > 6 ? 1 : 0),
    painted: { deep: "#3a4a88", high: "#fff6d8", round: 7, depth: 0.5 },
  },
]

const STREAKS = 34
const AIR = "#e4f0f4"

/** So far the string of the kite goes, to the low chimney. */
const STRING = [-5.2 * CELL, 7.4 * CELL] as const

export const snore: TrapLook = {
  glasses: [head, lid, brow, cheek, lips, cap, tassel, slate, ...kiteGlasses],
  splinters: ["#8fb4c4", "#c8d8ea", "#6a88a4"],
  create(trap) {
    const { box, way } = trap
    const nose = farOf(trap)
    const parts = [head, lid, brow, cheek, lips, cap, tassel].map(
      (glass) => createPart(glass).view,
    )
    const [face, eye, eyebrow, puff, mouth, hat, bob] = parts
    eye.position.set(-128, -46)
    eyebrow.position.set(-116, -94)
    hat.position.set(-206, -178)
    const cheekGlow = redHalo(cheek)
    const cheekHalo = new Container({ children: [cheekGlow] })
    const him = new Container({
      children: [face, eye, eyebrow, cheekHalo, puff, mouth, hat, bob],
    })
    him.position.set(nose.x, nose.y)
    him.scale.x = way
    const danger = new Graphics()
    const slates = slatesOf(trap).map(() => {
      const halo = redHalo(slate)
      const view = new Container({ children: [halo, createPart(slate).view] })
      return { view, halo }
    })
    const kite = createKite(trap, STRING, 6)
    const air = new Graphics()

    const drawAir = (now: Trap, time: number) => {
      air.clear()
      const isBlowing = now.mood === "strike"
      const drawn = warningOf(now)
      const might = isBlowing
        ? Math.min(1, now.moodSteps / 10, now.at * 6)
        : drawn * 0.5
      if (might <= 0) return
      const wide = box.right - box.left
      const speed = isBlowing ? 27 : -9
      // Above the chimneys it goes everywhere, and below them only from slate to slate.
      const open = slatesOf(now).map(({ end }, i) => {
        const [column, row] = now.plan.loose![i]
        return { from: (column - 2) * CELL, to: end, y: (row - 1.4) * CELL }
      })
      for (let i = 0; i < STREAKS; i += 1) {
        const low = i % 5 === 0 ? open[(i / 5) % open.length] : null
        const from = low ? Math.min(low.from, low.to) : box.left
        const far = low ? Math.max(120, Math.abs(low.to - low.from)) : wide
        const place = (((i * 0.618) % 1) * far + time * speed * way) % far
        const x = from + ((place + far) % far)
        const row = low ? low.y + (i % 3) * 34 : 0
        const y = low ? row : box.top + 50 + ((i * 0.381) % 1) * 9.4 * CELL
        const long = Math.min((isBlowing ? 210 : 80) * might, far * 0.5)
        const end = clamp(x - way * long, from, from + far)
        const bend = Math.sin(time / 9 + i) * 9
        air
          .moveTo(x, y)
          .bezierCurveTo(
            x + (end - x) * 0.3,
            y + bend,
            x + (end - x) * 0.7,
            y - bend,
            end,
            y,
          )
          .stroke({
            color: AIR,
            width: i % 3 ? 4 : 7,
            alpha: might * (i % 3 ? 0.5 : 0.72),
            cap: "round",
          })
      }
    }

    return {
      view: new Container({
        children: [him, danger, ...slates.map(({ view }) => view), kite.view],
      }),
      front: air,
      draw(now, at, time) {
        const warned = warningOf(now)
        const isBlowing = now.mood === "strike"
        const asleep = Math.sin(time / 34)
        // He is full of air at the end of the wind-up, and lets it out again.
        const full = isBlowing ? at : warned > 0 ? at : 0.08 + asleep * 0.08
        const shake = isBlowing ? Math.sin(time * 1.9) * 2.4 : 0
        him.position.y = nose.y + shake * 0.5
        face.rotation = -full * 0.035
        const swell = 0.72 + full * 0.62
        puff.position.set(-104 + full * 8, 88)
        puff.scale.set(swell + shake * 0.006, swell)
        cheekHalo.position.copyFrom(puff.position)
        cheekHalo.scale.copyFrom(puff.scale)
        cheekGlow.alpha = isBlowing ? at * 0.6 : warned * 0.9
        const open = isBlowing ? 1.1 : 0.62 + warned * 0.75
        mouth.position.set(isBlowing ? -14 : -30 - warned * 8, 74)
        mouth.scale.set(isBlowing ? 1.2 : 0.85, open)
        eyebrow.y = -84 - full * 14
        eyebrow.rotation = -full * 0.16
        eye.scale.y = isBlowing ? 0.8 : 1 + warned * 0.12
        hat.rotation = -0.03 - full * 0.05 + shake * 0.004
        // The tip of the cap goes up and down with every breath.
        const swing = isBlowing ? 0.75 : -warned * 0.5 + asleep * 0.08
        bob.position.set(-206 - 274, -178 + 22 + full * 14)
        bob.rotation = swing + shake * 0.03

        danger.clear()
        slatesOf(now).forEach(({ x, y, isFlying, isBroken, end }, i) => {
          const { view, halo } = slates[i]
          const isLoose = warned > 0
          const rattle = isLoose ? Math.sin(time * 1.5 + i) * warned : 0
          view.visible = !isBroken
          view.position.set(
            x + rattle * 2,
            y - warned * 8 - Math.abs(rattle) * 2,
          )
          view.rotation = isFlying
            ? Math.sin(time * 0.8 + i) * 0.07
            : rattle * 0.06
          view.alpha = now.mood === "rest" ? Math.min(1, now.moodSteps / 20) : 1
          halo.alpha = isFlying ? 1 : warned
          if (!isLoose) return
          drawDanger(
            danger,
            panesIn(
              Math.min(x, end),
              y - 8 - SLATE.high,
              Math.max(x, end),
              y - 8 + SLATE.high,
              90,
            ),
            warned * 0.6,
          )
        })
        const pull = isBlowing ? Math.min(1, now.moodSteps / 8) : -warned * 0.6
        kite.draw(now, pull * way, time)
        drawAir(now, time)
      },
    }
  },
}
