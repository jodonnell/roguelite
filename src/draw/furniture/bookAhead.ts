import { Container } from "pixi.js"
import { ACTS, AHEAD, BOOK_AT, LINES_KEPT } from "@/src/sim/furniture/bookAhead"
import { clamp01 } from "../between"
import { line, wash } from "../glass/brush"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"
import { GILT, MILK, TIMBER } from "../secrets/paint"
import { words } from "../words"

const HALF = 206
const TALL = 104

/** What it writes down, always a moment later. */
const SAYS: Readonly<Record<(typeof ACTS)[number], (name: string) => string>> =
  {
    comes: (name) => `${name} came to read.`,
    hops: (name) => `${name} hopped.`,
    strikes: (name) => `${name} hit thin air.`,
    dashes: (name) => `${name} was in a hurry.`,
    turns: (name) => `${name} turned round.`,
    waits: (name) => `${name} waited.`,
  }
/** What it has written too soon. */
const TELLS: Readonly<Record<string, (name: string) => string>> = {
  turns: (name) =>
    `Then ${name} turned round, and round, and round, until the room was dizzy.`,
  hops: (name) => `Then ${name} hopped four times, for no reason at all.`,
  strikes: (name) => `Then ${name} hit thin air three times. It had it coming.`,
}
const ENDS = "And that is why the story didn't end where it should have."

const cover: Glass = [
  ...[-1, 1].map((way) => ({
    points: limb(
      [way * 96, TALL + 34, way * 92, TALL + 12, way * 116, TALL - 6],
      [5, 6, 7],
    ),
    colors: ["#ffc23e"],
    light: 0.98,
    outer: 4,
    painted: GILT,
  })),
  {
    points: [
      -HALF,
      TALL,
      -HALF + 4,
      -TALL + 4,
      -HALF + 14,
      -TALL - 4,
      HALF - 14,
      -TALL - 4,
      HALF - 4,
      -TALL + 4,
      HALF,
      TALL,
      14,
      TALL + 4,
      0,
      TALL + 14,
      -14,
      TALL + 4,
    ],
    colors: ["#5a3aa0", "#6a4ab4", "#4e3090"],
    isSharp: true,
    light: 0.95,
    outer: 5.5,
    inner: 2.4,
    cut: (x) => Math.floor((x + 300) / 90),
    painted: { deep: "#1c0c54", high: "#c8a8ff", round: 9 },
  },
  ...[-1, 1].flatMap((way) =>
    [-1, 1].map((up) => ({
      points: [
        way * (HALF + 1),
        up * (TALL + 1),
        way * (HALF - 26),
        up * (TALL + 1),
        way * (HALF + 1),
        up * (TALL - 26),
      ],
      colors: ["#ffd564"],
      isSharp: true,
      light: 1.04,
      outer: 3.6,
      painted: GILT,
    })),
  ),
]
const PAGE = [
  -4, 92, -5, -84, -40, -95, -110, -97, -186, -88, -190, 90, -110, 82, -40, 84,
]
const page: Glass = [
  {
    points: PAGE,
    colors: ["#ffeccc", "#fff4dc"],
    light: 1,
    outer: 4.4,
    inner: 0.01,
    cut: (_, y) => (y < -10 ? 1 : 0),
    painted: {
      deep: "#b88a90",
      high: "#ffffff",
      round: 14,
      relief: 0.5,
      strokes: [wash([-14, -76, -12, 80], 16, 0.35)],
    },
  },
]
/** The page that isn't due yet is as blue as the evening. */
const ahead: Glass = [
  {
    points: PAGE.map((value, i) => (i % 2 ? value : -value)),
    colors: ["#2c3484", "#343c94", "#283078"],
    light: 0.9,
    outer: 4.4,
    inner: 1.8,
    cut: (x, y) => Math.floor((y + x * 0.25 + 200) / 74),
    painted: {
      deep: "#101450",
      high: "#8ca0f0",
      round: 14,
      relief: 0.5,
      strokes: [
        wash([14, -76, 12, 80], 16, 0.35),
        line([30, -78, 100, -84, 170, -78], 2.4, { paint: "#e8b850" }),
        line([30, 72, 100, 70, 170, 76], 2.4, { paint: "#e8b850" }),
      ],
    },
  },
]
const quill: Glass = [
  {
    points: [0, 0, 5, -14, 8, -44, 22, -74, 40, -88, 36, -62, 26, -38, 10, -14],
    colors: [OPAL[4], OPAL[1], OPAL[3]],
    light: 1.24,
    outer: 3.8,
    inner: 1.6,
    cut: (_, y) => Math.floor(-y / 32),
    painted: { ...MILK, strokes: [line([1, -3, 14, -42, 36, -82], 2.2)] },
  },
]
const bead = (color: string, light: number): Glass => [
  {
    points: ellipse(0, 0, 6.5, 6.5, 12),
    colors: [color],
    light,
    outer: 3,
    painted: MILK,
  },
]
const unlit = bead("#5c68b8", 0.8)
const lit = bead(OPAL[3], 1.45)
const shelf: Glass = [
  {
    points: box(-120, TALL + 30, 240, 13),
    colors: ["#c48664", "#b8785a", "#a86a50"],
    isSharp: true,
    light: 1,
    outer: 4.6,
    inner: 2,
    cut: (x) => Math.floor((x + 200) / 62),
    painted: TIMBER,
  },
]

const INK = "#3a2458"
const GOLD = "#ffe08a"
const LINE = { from: -66, apart: 33, x: -98, size: 23 }
/** The quill takes so long for a line. */
const WRITES = 22

export const bookAhead = secretLook({
  glasses: [shelf, cover, page, ahead, quill, unlit, lit],
  create(piece, { heir: { name } }) {
    const isFixed = true
    const lines = Array.from({ length: LINES_KEPT }, (_, i) =>
      words("", LINE.x, LINE.from + i * LINE.apart, {
        size: LINE.size,
        color: INK,
        isFixed,
      }),
    )
    const { act, times } = AHEAD[piece.length]
    const golden = words(TELLS[act]?.(name) ?? "", 98, -10, {
      size: 25,
      color: GOLD,
      wrap: 164,
      isFixed,
    })
    const beads = Array.from({ length: times }, (_, i) => {
      const on = createPart(lit).view
      const one = new Container({ children: [createPart(unlit).view, on] })
      one.position.set(98 + (i - (times - 1) / 2) * 22, 58)
      return { one, on }
    })
    const halo = createHalo(ahead, 36)
    halo.blendMode = "add"
    const pen = createPart(quill).view
    const open = new Container({
      children: [
        createPart(shelf).view,
        createPart(cover).view,
        createPart(page).view,
        halo,
        createPart(ahead).view,
        ...lines,
        golden,
        ...beads.map(({ one }) => one),
        pen,
      ],
    })
    const view = new Container({ children: [open] })
    view.position.set(piece.x, piece.y - BOOK_AT)
    let shown: readonly number[] = []
    let since = 99
    let shines = 0
    const isTrue = () => piece.state === "true" || piece.state === "closed"
    return {
      view,
      trembling: [],
      told({ what }) {
        if (what === "gilds" || what === "true") shines = 1
      },
      step() {
        since += 1
        shines *= 0.95
        if (piece.met === shown) return
        shown = piece.met
        since = 0
        lines.forEach((one, i) => {
          const code = shown.at(i)
          const before = i > 0 ? shown[i - 1] : -1
          if (code === undefined) one.text = ""
          else
            one.text = code === before ? "And again." : SAYS[ACTS[code]](name)
        })
        if (isTrue()) golden.text = ENDS
      },
      draw({ step }, alpha) {
        const time = step + alpha
        const last = Math.max(0, shown.length - 1)
        const writes = clamp01((since + alpha) / WRITES)
        lines.forEach((one, i) => {
          one.alpha = i === last ? writes : 0.62 + (i / LINES_KEPT) * 0.3
        })
        if (isTrue() && golden.text !== ENDS) golden.text = ENDS
        const isBusy = writes < 1 && shown.length > 0
        const y = LINE.from + last * LINE.apart + 10
        // It hangs in the air, and can't wait.
        pen.x = isBusy ? LINE.x - 70 + writes * 140 : LINE.x + 84
        pen.y = isBusy
          ? y + Math.sin(time * 1.4) * 3
          : y + 26 + Math.sin(time / 17) * 5
        pen.rotation = isBusy ? Math.sin(time * 1.1) * 0.12 : 0.1
        const isDone = isTrue()
        beads.forEach(({ one, on }, i) => {
          one.visible = !isDone
          on.visible = i < piece.spin
        })
        halo.tint = opalTint(time)
        halo.alpha = 0.3 + Math.sin(time / 24) * 0.1 + shines * 0.6
        golden.scale.set(1 + shines * 0.05)
      },
      lights: () => [
        opalLight(
          piece.x + 60,
          piece.y - BOOK_AT,
          0.56 + shines * 0.4,
          piece.steps,
          440,
        ),
      ],
    }
  },
})
