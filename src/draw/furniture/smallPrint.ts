import { Container } from "pixi.js"
import { PRINT, READS_STEPS } from "@/src/sim/furniture/smallPrint"
import { clamp01 } from "../between"
import { line } from "../glass/brush"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box, starOf } from "../glass/shapes"
import { MILK } from "../secrets/paint"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"
import { words } from "../words"

const star: Glass = [
  {
    points: starOf(0, 0, 40, 13, 6),
    colors: [...OPAL],
    isSharp: true,
    light: 1.15,
    outer: 5,
    inner: 2.2,
    cut: (x, y) => Math.floor(((Math.atan2(y, x) + Math.PI) / Math.PI) * 3),
    painted: MILK,
  },
]
const small: Glass = [
  {
    points: starOf(0, 0, 15, 5.5, 6),
    colors: [OPAL[3]],
    isSharp: true,
    light: 1.2,
    outer: 3.4,
    painted: MILK,
  },
]
/** A slip of paper that leans at the wall, with lines too small for anybody who walks by. */
const slip: Glass = [
  {
    points: [-52, 0, -48, -46, 50, -50, 54, -2],
    colors: ["#f4e6c8", "#ecdab8"],
    isSharp: true,
    light: 1,
    outer: 4.4,
    inner: 1.6,
    cut: (x) => (x < 8 ? 0 : 1),
    painted: {
      deep: "#a07a98",
      high: "#ffffff",
      round: 6,
      strokes: [-36, -26, -16].map((y, i) =>
        line([-12, y, 14, y - 2, i === 2 ? 26 : 42, y - 1], 2.4, {
          paint: "#4a3a8c",
          strength: 0.8,
        }),
      ),
    },
  },
]
const plate: Glass = [
  {
    points: box(-232, -30, 464, 60),
    colors: ["#1c1440"],
    light: 0.5,
    outer: 5,
    painted: { deep: "#0c0824", high: "#4c3c90", round: 8 },
  },
]

export const smallPrint = secretLook({
  glasses: [star, small, slip, plate],
  create(piece) {
    const way = piece.vx || 1
    const big = createPart(star).view
    const halo = createHalo(star, 34)
    halo.blendMode = "add"
    const above = new Container({ children: [halo, big] })
    above.position.set(-way * PRINT.star, -PRINT.high)
    const mark = createPart(small).view
    mark.position.set(-32, -32)
    const note = new Container({ children: [createPart(slip).view, mark] })
    note.x = way * PRINT.note
    const said = words("* And lived a little longer.", 0, 0, {
      size: 30,
      color: "#fff0cc",
    })
    const text = new Container({ children: [createPart(plate).view, said] })
    text.position.set(way * PRINT.note * 0.4, -290)
    const view = new Container({ children: [above, note] })
    const front = new Container({ children: [text] })
    for (const one of [view, front]) one.position.set(piece.x, piece.y)
    return {
      view,
      front,
      draw({ step }, alpha) {
        const time = step + alpha
        const reads = clamp01(piece.spin / READS_STEPS)
        const isRead = piece.state === "read"
        halo.tint = opalTint(time)
        halo.alpha = 0.22 + 0.06 * Math.sin(time / 29)
        big.rotation = Math.sin(time / 70) * 0.05
        // The small one answers the large one, in the same beat.
        const beat = Math.max(0, Math.sin(time / 24)) ** 8
        mark.scale.set(1 + beat * 0.3 + reads * 0.3)
        big.scale.set(1 + beat * 0.07)
        const since = piece.steps + alpha
        text.visible = isRead && since < 200
        text.alpha = Math.min(1, since / 14, (200 - since) / 20)
      },
      lights: () => [
        opalLight(
          piece.x - way * PRINT.star,
          piece.y - PRINT.high,
          0.24,
          piece.steps,
          260,
        ),
      ],
    }
  },
})
