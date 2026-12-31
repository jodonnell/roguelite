import { Container, Graphics } from "pixi.js"
import { LOOP_ASIDE, LOOP_UP, SIGNED } from "@/src/sim/furniture/signHere"
import { clamp01, mix } from "../between"
import { line, spot, wash } from "../glass/brush"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"
import { GILT, MILK } from "../secrets/paint"
import { words } from "../words"

const W = SIGNED + 24
/** The sheet, from the floor up. */
const LOW = 136
const HIGH = 296
/** The line to sign on, and how much smaller a jump is up there. */
const LINE = 164
const SMALL = 0.36
const INK = "#3a1a6c"

const paper: Glass = [
  {
    points: [
      -W,
      -HIGH + 6,
      -W + 70,
      -HIGH,
      W - 60,
      -HIGH + 5,
      W,
      -HIGH,
      W - 5,
      -LOW - 60,
      W,
      -LOW,
      W - 90,
      -LOW - 5,
      -W + 90,
      -LOW,
      -W,
      -LOW - 5,
      -W + 5,
      -LOW - 80,
    ],
    colors: ["#dcc49a", "#d4ba8e", "#e2cca4"],
    isSharp: true,
    light: 0.86,
    outer: 5,
    inner: 2,
    // The lead stays clear of what is written there.
    cut: (x, y) => (y < -232 ? (x < -6 ? 0 : x < 160 ? 1 : 2) : 3),
    painted: {
      deep: "#7a5a78",
      high: "#fff4d4",
      round: 14,
      strokes: [
        wash([-W + 10, -LOW - 12, W - 10, -LOW - 12], 14, 0.25),
        // Small print, which nobody has ever read
        ...[-262, -249].map((y) =>
          line([-10, y, 60, y + 2, 130, y], 3, {
            width: [2.4, 3, 1.6, 3, 2],
            strength: 0.4,
          }),
        ),
      ],
    },
  },
  ...[-W + 14, W - 14].map((x) => ({
    points: ellipse(x, -HIGH + 14, 8, 8, 14),
    colors: ["#ffd564"],
    light: 1.05,
    outer: 3.4,
    painted: GILT,
  })),
]
/** Hangs at the corner of the sheet until somebody has signed for it. */
const parcel: Glass = [
  {
    points: box(-30, 0, 60, 48),
    colors: ["#c98a50", "#b87842", "#d49a60"],
    isSharp: true,
    light: 1.04,
    outer: 4.6,
    inner: 2,
    cut: (x, y) => (x < 0 ? 0 : 1) + (y < 22 ? 0 : 1),
    painted: { deep: "#6a2c58", high: "#ffe8b8", round: 9 },
  },
  {
    points: box(-5, 0, 10, 48),
    colors: [OPAL[2]],
    isSharp: true,
    light: 1.3,
    outer: 2.6,
    painted: MILK,
  },
  ...[-1, 1].map((side) => ({
    points: [0, 1, side * 8, -13, side * 22, -14, side * 20, -3],
    colors: [side < 0 ? OPAL[1] : OPAL[0]],
    light: 1.35,
    outer: 3,
    painted: MILK,
  })),
]
/** Its tip is at 0. */
const pen: Glass = [
  {
    points: [0, 0, -3, -12, 3, -20, 8, -12],
    colors: ["#ffd564"],
    isSharp: true,
    light: 1.1,
    outer: 3,
    painted: GILT,
  },
  {
    points: [2, -14, 4, -40, 18, -68, 38, -82, 36, -56, 24, -32, 9, -15],
    colors: [OPAL[4], OPAL[2], OPAL[0]],
    light: 1.3,
    outer: 3.6,
    inner: 2,
    cut: (_, y) => Math.floor((y + 90) / 26),
    painted: {
      ...MILK,
      strokes: [line([5, -18, 14, -44, 33, -76], 2.6)],
    },
  },
  {
    points: limb([4, -14, 6, -22], [4, 4]),
    colors: ["#6a58c4"],
    light: 0.9,
    outer: 2.4,
    painted: { deep: "#1c1060", high: "#d0c0ff" },
  },
]
const blob: Glass = [
  {
    points: [-22, 2, -14, -14, 4, -17, 20, -8, 24, 8, 8, 18, -10, 14],
    colors: ["#4a2a86"],
    light: 0.8,
    outer: 3,
    painted: {
      deep: "#1c0c50",
      high: "#b8a0f0",
      strokes: [spot(ellipse(-6, -6, 4, 2.6), "light")],
    },
  },
]
const LOOP_WIDE = 78
/** How high the dots are at this place of the line. */
const dotsAt = (x: number) =>
  Math.max(
    0,
    ...[-1, 1].map((side) => {
      const away = (x - side * LOOP_ASIDE) / LOOP_WIDE
      return (1 - away * away) * (LOOP_UP + 34) * SMALL
    }),
  )
/** The parcel falls for so long. */
const DROPS = 22

export const signHere = secretLook({
  glasses: [paper, parcel, pen, blob],
  create(piece) {
    const dots = new Graphics()
    for (let x = -SIGNED + 14; x <= SIGNED - 14; x += 14) {
      dots.circle(x, -LINE - dotsAt(x), 3.4)
    }
    dots.fill({ color: INK, alpha: 0.62 })
    const ends = new Graphics()
    for (const side of [-1, 1]) {
      const x = side * (SIGNED - 12)
      ends
        .moveTo(x - 7, -LINE - 7)
        .lineTo(x + 7, -LINE + 7)
        .moveTo(x + 7, -LINE - 7)
        .lineTo(x - 7, -LINE + 7)
    }
    ends.stroke({ color: INK, width: 4.5, cap: "round" })
    const ink = new Graphics()
    const quill = createPart(pen).view
    const mess = createPart(blob).view
    const goods = createPart(parcel).view
    const shine = createHalo(parcel, 26)
    shine.blendMode = "add"
    const present = new Container({ children: [shine, goods] })
    const title = words("Sign here, please.", -SIGNED + 122, -HIGH + 32, {
      size: 30,
      color: INK,
    })
    const sheet = new Container({
      children: [createPart(paper).view, title, dots, ends, ink, mess, quill],
    })
    const view = new Container({ children: [sheet, present] })
    view.position.set(piece.x, piece.y)
    /** Where the pen has been since it began: this is what the signature looks like. */
    let been: number[] = []
    let faded = 0
    const at = { x: -SIGNED + 12, y: 0, wasX: -SIGNED + 12, wasY: 0 }
    return {
      view,
      trembling: [sheet],
      told({ what }) {
        if (what === "writes") been = []
      },
      step({ hero }) {
        at.wasX = at.x
        at.wasY = at.y
        const { state } = piece
        const x = Math.max(-SIGNED, Math.min(SIGNED, hero.x - piece.x))
        const up = Math.max(0, Math.min(230, piece.y - hero.y)) * SMALL
        if (state === "writes") {
          at.x = x
          at.y = up
          been.push(x, -LINE - up)
        } else if (state === "signed") {
          at.x += (SIGNED + 6 - at.x) * 0.1
          at.y += (14 - at.y) * 0.1
        } else {
          // It waits at the end that is nearer.
          const near = Math.sign(hero.x - piece.x || -1) * (SIGNED - 12)
          at.x += (near - at.x) * 0.08
          at.y += (6 - at.y) * 0.1
        }
        faded =
          state === "blots" || state === "" ? Math.min(1, faded + 0.03) : 0
      },
      draw({ step }, alpha) {
        const time = step + alpha
        const { state, steps } = piece
        const isDone = state === "signed"
        const x = mix(at.wasX, at.x, alpha)
        const y = -LINE - mix(at.wasY, at.y, alpha)
        const waits = state === "writes" || isDone ? 0 : Math.sin(time / 14) * 5
        quill.position.set(x, y - Math.abs(waits))
        quill.rotation = state === "writes" ? Math.sin(time * 0.5) * 0.08 : 0
        ink.clear()
        if (been.length >= 4) {
          for (const [width, color] of [
            [9, isDone ? "#ffe9a8" : INK],
            [5, isDone ? INK : "#6a42b0"],
          ] as const) {
            ink.moveTo(been[0], been[1])
            for (let i = 2; i < been.length; i += 2) {
              ink.lineTo(been[i], been[i + 1])
            }
            ink.stroke({ width, color, cap: "round", join: "round" })
          }
        }
        ink.alpha = 1 - faded
        mess.visible = state === "blots" || (state === "" && faded < 1)
        mess.position.set(been.at(-2) ?? 0, (been.at(-1) ?? -LINE) + 4)
        mess.alpha = 1 - faded * 0.9
        const falls = isDone ? clamp01(steps / DROPS) : 0
        present.visible = falls < 1
        present.position.set(
          mix(SIGNED - 34, 0, falls),
          mix(-HIGH + 26, -40, falls ** 2) - Math.sin(falls * Math.PI) * 40,
        )
        present.rotation = Math.sin(time / 37) * 0.06 + falls * 2
        shine.tint = opalTint(time)
        shine.alpha = 0.36 + Math.sin(time / 21) * 0.16
        dots.alpha = isDone ? 0.3 : 1
      },
      lights: () => [
        opalLight(
          piece.x,
          piece.y - 210,
          piece.state === "signed" ? 0.55 : 0.24,
          piece.steps,
          400,
        ),
      ],
    }
  },
})
