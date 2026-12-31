import { Container } from "pixi.js"
import { SLAB } from "@/src/sim/furniture/looseSlab"
import { line, wash } from "../glass/brush"
import { shards } from "../glass/cuts"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box } from "../glass/shapes"
import { MILK, STEEL } from "../secrets/paint"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"
import { createSpring } from "../spring"

const W = SLAB.width / 2

const stone: Glass = [
  {
    points: [
      -W,
      4,
      -W + 5,
      -SLAB.height,
      W - 5,
      -SLAB.height,
      W,
      4,
      W - 12,
      13,
      -W + 12,
      13,
    ],
    colors: ["#8f8cc0", "#a09dd0", "#7e7bb0"],
    isSharp: true,
    light: 0.86,
    outer: 5.5,
    inner: 2.6,
    cut: shards(54, 3),
    painted: {
      ...STEEL,
      round: 6,
      strokes: [
        wash([-W + 10, 6, W - 10, 6], 8, 0.5),
        // Somebody has counted here.
        line([-22, -11, -22, 0], 3),
        line([-12, -11, -12, 0], 3),
        line([-2, -11, -2, 0], 3),
      ],
    },
  },
]
const light: Glass = [
  {
    points: box(-W + 2, 0, 2 * W - 4, 17),
    colors: OPAL,
    isSharp: true,
    light: 1.3,
    outer: 3,
    inner: 1.6,
    cut: (x) => Math.floor((x + W) / 24),
    painted: MILK,
  },
]

export const looseSlab = secretLook({
  glasses: [stone, light],
  create(piece) {
    const shine = createHalo(light, 60)
    shine.blendMode = "add"
    const under = createPart(light).view
    const slab = createPart(stone).view
    const view = new Container({ children: [shine, under, slab] })
    view.position.set(piece.x, piece.y)
    const tilt = createSpring(0, { stiffness: 0.09, damping: 0.88 })
    const sink = createSpring(0, { stiffness: 0.16, damping: 0.8 })
    return {
      view,
      trembling: [],
      step(run) {
        sink.step(Math.min(piece.hits, 2) * 6)
        // It rocks by itself now and then, as nothing holds it.
        const rocks = piece.steps % 190 < 12 ? 0.022 : 0
        const by = Math.abs(run.hero.x - piece.x) < W && run.hero.isGrounded
        const leans = by ? ((run.hero.x - piece.x) / W) * 0.035 : 0
        tilt.step(leans + (Math.floor(piece.steps / 190) % 2 ? rocks : -rocks))
      },
      told({ what }, run) {
        if (what !== "wobbles") return
        tilt.kick(run.hero.x < piece.x ? -0.03 : 0.03)
      },
      draw({ step }, alpha) {
        const time = step + alpha
        slab.y = sink.now()
        slab.rotation = tilt.now()
        shine.tint = opalTint(time)
        shine.alpha =
          0.55 +
          piece.hits * 0.16 +
          Math.abs(tilt.now()) * 7 +
          0.06 * Math.sin(time / 33)
      },
      lights: () => [
        opalLight(
          piece.x,
          piece.y - 10,
          0.6 + piece.hits * 0.2,
          piece.steps,
          280,
        ),
      ],
    }
  },
})
