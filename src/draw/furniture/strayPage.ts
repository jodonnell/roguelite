import { Container } from "pixi.js"
import { PAGE_HIGH } from "@/src/sim/furniture/strayPage"
import { BOOK_HIGH, READS_AFTER } from "@/src/sim/furniture/tornBook"
import type { Run } from "@/src/sim/state"
import { clamp01, mix, smooth } from "../between"
import { line, wash } from "../glass/brush"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { limb } from "../glass/shapes"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"
import { GILT, MILK, TIMBER } from "../secrets/paint"
import { words } from "../words"

const PAPER = {
  deep: "#a87aa0",
  high: "#ffffff",
  round: 7,
  relief: 0.6,
} as const
const written = (way: number, rows: readonly number[]) =>
  rows.map((y, i) =>
    line(
      [way * 6, y, way * 16, y - 2, way * (i % 3 === 2 ? 20 : 30), y - 1],
      2,
      {
        paint: "#5a4aa0",
        strength: 0.8,
      },
    ),
  )

/** Half of a page that has made up its mind to be a bird. It turns at x = 0. */
const wing: Glass = [
  {
    points: [0, 24, 0, -24, 14, -29, 30, -24, 40, -27, 36, 0, 39, 22, 22, 27],
    colors: ["#fff4d8", "#ffeabc", OPAL[1]],
    light: 1.16,
    outer: 4,
    inner: 1.8,
    cut: (x, y) => (x + y * 0.5 > 34 ? 2 : y < 2 ? 0 : 1),
    painted: { ...PAPER, strokes: written(1, [-16, -7, 2, 11]) },
  },
]

const TABLE = -BOOK_HIGH + 10
const stand: Glass = [
  {
    points: limb([0, TABLE + 14, -2, -40, 0, -10], [6, 8, 10]),
    colors: ["#a8644e", "#94543f"],
    light: 0.92,
    outer: 4.4,
    cut: (_, y) => (y < -42 ? 0 : 1),
    painted: TIMBER,
  },
  {
    points: [-36, 2, -26, -10, 0, -17, 26, -10, 36, 2, 14, -2, 0, -6, -14, -2],
    colors: ["#a8644e"],
    light: 0.92,
    outer: 4.4,
    painted: TIMBER,
  },
  {
    points: [-66, TABLE + 4, 66, TABLE + 4, 54, TABLE + 17, -54, TABLE + 17],
    colors: ["#c48664", "#b8785a", "#a86a50"],
    isSharp: true,
    light: 1,
    outer: 4.6,
    inner: 2,
    cut: (x) => Math.floor((x + 80) / 44),
    painted: TIMBER,
  },
]
/** The page before, and the cover. On the right there are only rags. */
const book: Glass = [
  {
    points: [-66, TABLE + 2, -62, TABLE - 38, 62, TABLE - 38, 66, TABLE + 2],
    colors: ["#5a3aa0", "#6a4ab4"],
    isSharp: true,
    light: 0.95,
    outer: 4.6,
    cut: (x) => (x < 0 ? 0 : 1),
    painted: { deep: "#1c0c54", high: "#c8a8ff", round: 6 },
  },
  {
    points: [
      -3,
      TABLE - 4,
      -4,
      TABLE - 38,
      -24,
      TABLE - 48,
      -56,
      TABLE - 42,
      -59,
      TABLE - 5,
      -28,
      TABLE - 11,
    ],
    colors: ["#fff4d8", "#ffeabc"],
    light: 1.06,
    outer: 4,
    inner: 1.8,
    cut: (_, y) => (y < TABLE - 24 ? 0 : 1),
    painted: {
      ...PAPER,
      strokes: [
        ...[-38, -30, -22].map((y) =>
          line(
            [-50, TABLE + y + 3, -30, TABLE + y - 2, -11, TABLE + y + 3],
            2,
            {
              paint: "#5a4aa0",
              strength: 0.8,
            },
          ),
        ),
        wash([-6, TABLE - 34, -6, TABLE - 8], 7, 0.4),
      ],
    },
  },
]
/** What is left of the page: a jagged edge, that shines. */
const stub: Glass = [
  {
    points: [
      2,
      TABLE - 4,
      3,
      TABLE - 38,
      13,
      TABLE - 45,
      10,
      TABLE - 37,
      18,
      TABLE - 32,
      11,
      TABLE - 26,
      17,
      TABLE - 19,
      10,
      TABLE - 14,
      15,
      TABLE - 7,
    ],
    colors: [OPAL[1], OPAL[3]],
    isSharp: true,
    light: 1.3,
    outer: 3.4,
    inner: 1.4,
    cut: (_, y) => (y < TABLE - 24 ? 0 : 1),
    painted: MILK,
  },
]
const leafOf = (tint: string): Glass => [
  {
    points: [0, -4, 0, -38, 20, -48, 53, -42, 56, -5, 26, -11],
    colors: ["#fff4d8", tint],
    light: 1.12,
    outer: 4,
    inner: 1.8,
    cut: (_, y) => (y < -24 ? 0 : 1),
    painted: { ...PAPER, strokes: written(1.5, [-34, -27, -20]) },
  },
]
const home = leafOf(OPAL[1])
const leaves = leafOf("#ffeabc")
const clasp: Glass = [
  {
    points: [
      -6,
      TABLE - 2,
      6,
      TABLE - 2,
      5,
      TABLE + 8,
      0,
      TABLE + 12,
      -5,
      TABLE + 8,
    ],
    colors: ["#ffd564"],
    light: 1.05,
    outer: 3.2,
    painted: GILT,
  },
]

/** What falls out of it on its way. They hang in the air, and tell where it went. */
const LETTERS = "once upon a door"
const LIT_EVERY = 3
const wayOf = (run: Run, door: number) => {
  const { side, box } = run.rooms[run.at].doors[door]
  const isUpright = side === "left" || side === "right"
  return {
    x: (box.left + box.right) / 2,
    y: isUpright ? box.bottom - PAGE_HIGH : (box.top + box.bottom) / 2,
  }
}

export const strayPage = secretLook({
  glasses: [wing],
  create(piece, run) {
    const wings = [-1, 1].map((way) => {
      const one = createPart(wing).view
      one.scale.x = way
      return { one, way }
    })
    const halo = createHalo(wing, 34)
    halo.blendMode = "add"
    const page = new Container({
      children: [halo, ...wings.map(({ one }) => one)],
    })
    const to = piece.length >= 0 ? wayOf(run, piece.length) : null
    const from = { x: piece.homeX, y: piece.homeY - PAGE_HIGH }
    const letters = to
      ? [...LETTERS].flatMap((letter, i, all) => {
          if (letter === " ") return []
          const part = (i + 1) / (all.length + 1)
          const x = mix(from.x, to.x, part)
          const y = mix(from.y, to.y, part) + Math.sin(i * 1.7) * 16
          const one = words(letter, x, y, {
            size: 46,
            color: OPAL[i % OPAL.length],
            hasEdge: true,
            isFixed: true,
          })
          one.alpha = 0
          return [{ one, y, part, i }]
        })
      : []
    const view = new Container({
      children: [...letters.map(({ one }) => one), page],
    })
    let turn = 0
    return {
      view,
      trembling: [],
      draw({ step }, alpha) {
        const time = step + alpha
        const { state } = piece
        const steps = piece.steps + alpha
        const x = mix(piece.wasX, piece.x, alpha)
        const y = mix(piece.wasY, piece.y, alpha)
        const flies = state === "flies"
        page.visible = state === "rests" || flies
        // On the floor it only shivers. Then it beats twice, and is off.
        const up = flies ? 0 : PAGE_HIGH - 52 + Math.sin(time / 21) * 5
        const loops = flies ? Math.sin(steps / 10) * 26 * smooth(steps / 14) : 0
        page.position.set(x, y - up + loops)
        const beat = flies
          ? Math.sin(time * 0.55)
          : 0.62 + Math.sin(time / 11) * 0.2 + Math.sin(time / 3) * 0.05
        for (const { one, way } of wings) {
          one.scale.x = way * (0.3 + 0.7 * Math.abs(beat))
          one.skew.y = way * beat * (flies ? -0.45 : -0.2)
        }
        const way = Math.sign(piece.x - piece.wasX)
        turn += ((flies ? way * 0.3 : Math.sin(time / 27) * 0.1) - turn) * 0.1
        page.rotation = turn
        halo.tint = opalTint(time)
        halo.alpha = 0.5
        const far = to
          ? clamp01(
              Math.hypot(x - from.x, y - from.y) /
                Math.max(1, Math.hypot(to.x - from.x, to.y - from.y)),
            )
          : 0
        for (const { one, y: at, part, i } of letters) {
          const isOut = state === "gone" || (flies && far > part)
          one.alpha += ((isOut ? 1 : 0) - one.alpha) * 0.12
          one.visible = one.alpha > 0.01
          one.y = at + Math.sin(time / 30 + i) * 7
          one.rotation = Math.sin(time / 40 + i * 2) * 0.3
        }
      },
      // In the dark nobody would see the letters, and they are the way it went.
      lights: () => [
        ...(page.visible
          ? [opalLight(piece.x, piece.y - 50, 0.56, piece.steps, 320)]
          : []),
        ...letters
          .filter(({ one, i }) => i % LIT_EVERY === 0 && one.alpha > 0.3)
          .map(({ one, i }) =>
            opalLight(one.x, one.y, 0.5, piece.steps + i * 20, 260),
          ),
      ],
    }
  },
})

const FLICKS = 4

export const tornBook = secretLook({
  glasses: [stand, book, stub, home, leaves, clasp],
  create(piece) {
    const halo = createHalo(stub, 40)
    halo.blendMode = "add"
    const mended = createPart(home).view
    mended.position.set(3, TABLE)
    const flicks = Array.from({ length: FLICKS }, () => {
      const one = createPart(leaves).view
      one.position.set(0, TABLE)
      return one
    })
    const rags = createPart(stub).view
    const view = new Container({
      children: [
        createPart(stand).view,
        createPart(book).view,
        halo,
        rags,
        mended,
        ...flicks,
        createPart(clasp).view,
      ],
    })
    view.position.set(piece.x, piece.y)
    return {
      view,
      draw({ step }, alpha) {
        const time = step + alpha
        const isWhole = piece.state === "whole"
        const steps = piece.steps + alpha
        mended.visible = isWhole
        rags.visible = !isWhole
        halo.tint = opalTint(time)
        halo.alpha = isWhole
          ? Math.max(0.12, 0.8 - steps / 160)
          : 0.4 + Math.sin(time / 19) * 0.2
        // Glad to be whole, it leafs through itself once.
        flicks.forEach((one, i) => {
          const part = (steps - 12 - i * 11) / 22
          one.visible =
            isWhole && part > 0 && part < 1 && steps < READS_AFTER + 20
          one.scale.x = Math.cos(clamp01(part) * Math.PI)
          one.skew.y = Math.sin(clamp01(part) * Math.PI) * -0.5
        })
      },
      lights: () => [
        opalLight(piece.x, piece.y - BOOK_HIGH, 0.46, piece.steps, 300),
      ],
    }
  },
})
