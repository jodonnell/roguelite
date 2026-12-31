import { Container, Graphics } from "pixi.js"
import { AUNT } from "@/src/sim/furniture/crookedAunt"
import { line, ring, spot, wash } from "../glass/brush"
import { mix } from "../between"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box, ellipse } from "../glass/shapes"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"
import { GILT, MILK } from "../secrets/paint"

const W = AUNT.wide
const H = AUNT.tall
/** It hangs by this, over its middle. */
const NAIL = -H - 26

const SKIN = ["#f0bfae", "#e4a898"]
const INK = "#3a1a44"

/** Around its middle. She sits in it, looking out at whoever comes in. */
const portrait: Glass = [
  {
    points: box(-W, -H, 2 * W, 2 * H),
    colors: ["#ffd564", "#f0b040", "#ffc23e"],
    isSharp: true,
    light: 1,
    outer: 5.5,
    inner: 2.4,
    cut: (x, y) =>
      Math.abs(x) / W > Math.abs(y) / H ? (x < 0 ? 0 : 1) : y < 0 ? 2 : 3,
    painted: { ...GILT, round: 12 },
  },
  {
    points: box(-W + 14, -H + 14, 2 * W - 28, 2 * H - 28),
    colors: ["#2f6a78", "#3a7c86", "#28586c"],
    isSharp: true,
    light: 0.8,
    outer: 4,
    inner: 2,
    cut: (x, y) => Math.floor((x + y * 0.4 + 200) / 34),
    painted: { deep: "#142858", high: "#8adcd0", round: 20 },
  },
  // Her best dress, which hasn't been let out of the frame since
  {
    points: [-44, 65, -38, 34, -20, 22, 0, 26, 20, 22, 38, 34, 44, 65],
    colors: ["#7a4aa8", "#8a5ab8", "#6a3e98"],
    light: 0.92,
    outer: 4.5,
    inner: 2.2,
    cut: (x) => (x < -14 ? 0 : x < 14 ? 1 : 2),
    painted: {
      deep: "#2c1060",
      high: "#e0b0ff",
      round: 14,
      strokes: [
        line([-28, 62, -24, 44, -14, 28], 2.4),
        line([28, 62, 24, 44, 14, 28], 2.4),
      ],
    },
  },
  {
    points: [-15, 30, -9, 12, 9, 12, 15, 30, 0, 38],
    colors: ["#fff2dc"],
    light: 1,
    outer: 3.4,
    painted: { deep: "#9a7ab8", high: "#ffffff", round: 6 },
  },
  {
    points: ellipse(0, 34, 7, 8, 14),
    colors: OPAL,
    light: 1.4,
    outer: 3,
    painted: MILK,
  },
  // A tower of gray hair, as it was worn then
  {
    points: [
      -29, 0, -36, -20, -30, -40, -20, -56, 2, -61, 24, -54, 34, -36, 34, -16,
      28, 2,
    ],
    colors: ["#c8c4ea", "#b4b0de", "#dcd8f6"],
    light: 0.98,
    outer: 4.5,
    inner: 2,
    cut: (x, y) => Math.floor((x * 0.8 + y * 0.3 + 90) / 18),
    painted: {
      deep: "#5a4a9a",
      high: "#ffffff",
      round: 12,
      strokes: [
        line([-26, -18, -18, -40, 0, -52], 2.4),
        line([28, -16, 22, -38, 6, -52], 2.4),
      ],
    },
  },
  {
    points: [
      -22, -14, -16, -28, 0, -32, 17, -28, 23, -14, 20, 6, 0, 20, -19, 6,
    ],
    colors: SKIN,
    light: 1.06,
    outer: 4,
    painted: {
      deep: "#a4587a",
      high: "#fff0d8",
      round: 12,
      strokes: [
        wash([-15, 4, -9, 6], 6, 0.35, "#e07a8a"),
        wash([15, 4, 9, 6], 6, 0.35, "#e07a8a"),
        line([1, -12, 4, -1, -2, 1], 2.2),
      ],
    },
  },
]
const eyesOf = (lids: number) =>
  [-10, 11].flatMap((x) => [
    spot(ring(x, -12, 5.4, 4.6 - lids), "#fff8e8"),
    spot(ring(x, -12 + lids * 0.4, 2.3, 2.8 - lids * 0.5), INK),
  ])
const faceOf = (
  strokes: NonNullable<Glass[0]["painted"]>["strokes"],
): Glass => [
  {
    points: [
      -22, -14, -16, -28, 0, -32, 17, -28, 23, -14, 20, 6, 0, 20, -19, 6,
    ],
    colors: SKIN,
    light: 1.06,
    outer: 0,
    painted: { deep: "#a4587a", high: "#fff0d8", round: 12, strokes },
  },
]
/** One brow up, and a mouth like a purse that is shut. */
const sour = faceOf([
  ...eyesOf(1.4),
  line([-18, -17, -10, -20, -3, -16], 3.4),
  line([4, -21, 12, -26, 19, -20], 3.4),
  line([1, -10, 4, -1, -2, 1], 2.2),
  line([-8, 10, 0, 7, 9, 11], 3.6, { width: [2, 3.6, 2] }),
])
const pleased = faceOf([
  line([-16, -11, -10, -16, -4, -11], 3.4, { width: [2, 3.4, 2] }),
  line([5, -11, 11, -16, 17, -11], 3.4, { width: [2, 3.4, 2] }),
  line([1, -10, 4, -1, -2, 1], 2.2),
  line([-9, 6, 0, 13, 10, 5], 3.8, { width: [2, 3.8, 2] }),
  wash([-15, 3, -10, 5], 7, 0.5, "#e07a8a"),
  wash([16, 3, 11, 5], 7, 0.5, "#e07a8a"),
])

export const crookedAunt = secretLook({
  glasses: [portrait, sour, pleased],
  create(piece) {
    /** Paler, where she hung straight for a hundred years: that is how it should be. */
    const pale = new Graphics()
      .rect(-W - 4, -H - 4, 2 * W + 8, 2 * H + 8)
      .fill({ color: "#f0e4ff", alpha: 0.3 })
      .stroke({ color: "#fff4d0", width: 3, alpha: 0.55 })
    const halo = createHalo(portrait.slice(0, 1), 34)
    halo.blendMode = "add"
    const cross = createPart(sour).view
    const glad = createPart(pleased).view
    const strings = new Graphics()
      .moveTo(-W + 16, -H + 4)
      .lineTo(0, NAIL)
      .lineTo(W - 16, -H + 4)
      .stroke({ color: "#1c1040", width: 7 })
      .moveTo(-W + 16, -H + 4)
      .lineTo(0, NAIL)
      .lineTo(W - 16, -H + 4)
      .stroke({ color: "#e8c070", width: 3 })
    const frame = new Container({
      children: [halo, strings, createPart(portrait).view, cross, glad],
    })
    // It turns around the nail.
    frame.pivot.set(0, NAIL)
    frame.position.set(0, NAIL)
    const nail = new Graphics()
      .circle(0, NAIL, 7)
      .fill("#1c1040")
      .circle(0, NAIL, 4.4)
      .fill("#ffe08a")
    const view = new Container({ children: [pale, frame, nail] })
    view.position.set(piece.x, piece.y - AUNT.high)
    let spins = 0
    return {
      view,
      trembling: [cross],
      told({ what }) {
        if (what === "tumbles") spins = 1
      },
      step() {
        spins = Math.max(0, spins - 1 / 34)
      },
      draw({ step }, alpha) {
        const time = step + alpha
        const isGlad = piece.state === "content"
        const round = spins * spins * Math.PI * 2 * Math.sign(piece.spin || 1)
        const swings =
          piece.state === "swings"
            ? Math.sin(piece.steps * 0.34) * 0.05 * Math.exp(-piece.steps / 16)
            : 0
        frame.rotation = mix(piece.wasTurn, piece.turn, alpha) + swings + round
        glad.visible = isGlad
        cross.visible = !isGlad
        pale.visible = !isGlad
        halo.tint = opalTint(time)
        halo.alpha = isGlad ? 0.42 : 0.12
      },
      lights: () => [
        opalLight(
          piece.x,
          piece.y - AUNT.high,
          piece.state === "content" ? 0.6 : 0.26,
          piece.steps,
          330,
        ),
      ],
    }
  },
})
