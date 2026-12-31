import { Container, Graphics } from "pixi.js"
import { AUNT } from "@/src/sim/furniture/dizzyAunt"
import { line, ring, spot, wash } from "../glass/brush"
import { mix } from "../between"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"
import { GILT, MILK } from "../secrets/paint"

const W = AUNT.wide
const H = AUNT.tall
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
/** Both brows up, and a mouth like the hole of a flute. */
const dread = faceOf([
  ...eyesOf(-0.6),
  line([-19, -21, -11, -26, -4, -21], 3.2),
  line([5, -21, 12, -26, 20, -21], 3.2),
  line([1, -10, 4, -1, -2, 1], 2.2),
  spot(ring(0, 10, 4.2, 5.2), INK),
])
/** What has come loose of her hair, over the top of her head. */
const locks: Glass = [-22, -9, 5, 20].map((x, i) => ({
  points: limb(
    [x, -46, x + (i % 2 ? 5 : -4), -56, x * 1.1, -66 - (i % 3) * 2],
    [6, 5, 2],
  ),
  colors: [i % 2 ? "#dcd8f6" : "#c8c4ea"],
  light: 1,
  outer: 3,
  painted: { deep: "#5a4a9a", high: "#ffffff", round: 5 },
}))
const pleased = faceOf([
  line([-16, -11, -10, -16, -4, -11], 3.4, { width: [2, 3.4, 2] }),
  line([5, -11, 11, -16, 17, -11], 3.4, { width: [2, 3.4, 2] }),
  line([1, -10, 4, -1, -2, 1], 2.2),
  line([-9, 6, 0, 13, 10, 5], 3.8, { width: [2, 3.8, 2] }),
  wash([-15, 3, -10, 5], 7, 0.5, "#e07a8a"),
  wash([16, 3, 11, 5], 7, 0.5, "#e07a8a"),
])

export const dizzyAunt = secretLook({
  glasses: [portrait, dread, locks, pleased],
  create(piece) {
    /** Paler, where she hung for a hundred years. */
    const pale = new Graphics()
      .rect(-W - 4, -H - 4, 2 * W + 8, 2 * H + 8)
      .fill({ color: "#f0e4ff", alpha: 0.3 })
      .stroke({ color: "#fff4d0", width: 3, alpha: 0.55 })
    const halo = createHalo(portrait.slice(0, 1), 34)
    halo.blendMode = "add"
    const cross = createPart(dread).view
    const loose = createPart(locks).view
    const glad = createPart(pleased).view
    const frame = new Container({
      children: [halo, createPart(portrait).view, loose, cross, glad],
    })
    const view = new Container({ children: [pale, frame] })
    view.position.set(piece.x, piece.y - AUNT.high)
    let shaken = 0
    return {
      view,
      trembling: [cross],
      told({ what }) {
        if (what !== "content") shaken = 1
      },
      step() {
        shaken *= 0.94
      },
      draw({ step }, alpha) {
        const time = step + alpha
        const isGlad = piece.state === "content"
        // She holds her breath, and trembles, as long as she hangs like that.
        const dreads = isGlad ? 0 : Math.sin(time / 5) * 0.012
        frame.rotation =
          mix(piece.wasTurn, piece.turn, alpha) +
          dreads +
          Math.sin(time * 0.7) * shaken * 0.07
        glad.visible = isGlad
        cross.visible = !isGlad
        // It falls down to where the floor is for now.
        loose.alpha = Math.max(0, Math.min(1, -Math.cos(piece.turn) * 2 + 0.6))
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
