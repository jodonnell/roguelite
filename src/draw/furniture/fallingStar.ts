import { Container, Graphics } from "pixi.js"
import {
  isFalling,
  STAR_FALLS,
  starAt,
  TWINKLES,
} from "@/src/sim/furniture/fallingStar"
import { clamp01, mix } from "../between"
import { line, spot, wash } from "../glass/brush"
import { fan } from "../glass/cuts"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse } from "../glass/shapes"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"
import { MILK } from "../secrets/paint"

/** Five short arms, a little plump. It has its eyes shut tight. */
export const star: Glass = [
  {
    points: Array.from({ length: 10 }, (_, i) => {
      const turn = -Math.PI / 2 + (i / 10) * Math.PI * 2
      const far = i % 2 ? 18 : 34
      return [Math.cos(turn) * far, Math.sin(turn) * far]
    }).flat(),
    colors: OPAL,
    light: 1.35,
    outer: 5,
    inner: 2,
    cut: fan(0, 0, 5),
    painted: MILK,
  },
  {
    points: ellipse(0, 1, 13, 12, 18),
    colors: ["#fff6d4"],
    light: 1.35,
    outer: 2.6,
    painted: {
      deep: "#d8a880",
      high: "#ffffff",
      round: 6,
      strokes: [
        line([-8, -2, -5, 1, -2, -2], 2.6, { width: [1.6, 2.6, 1.6] }),
        line([2, -2, 5, 1, 8, -2], 2.6, { width: [1.6, 2.6, 1.6] }),
        spot(ellipse(0, 7, 2, 2.4, 10), "#3a1a5c"),
        wash([-9, 4, -7, 5], 4, 0.5, "#e07ab0"),
        wash([9, 4, 7, 5], 4, 0.5, "#e07ab0"),
      ],
    },
  },
]

/** The star, and what it draws behind it: splinters that get smaller. */
export const createComet = () => {
  const halo = createHalo(star, 40)
  halo.blendMode = "add"
  const body = new Container({ children: [halo, createPart(star).view] })
  const tail = new Graphics()
  return {
    view: new Container({ children: [tail, body] }),
    place(
      x: number,
      y: number,
      way: Readonly<{ x: number; y: number }>,
      time: number,
      long: number,
    ) {
      body.position.set(x, y)
      body.rotation = time * 0.09 * (long > 0 ? 1 : 0.2)
      halo.tint = opalTint(time * 3)
      halo.alpha = 0.7
      tail.clear()
      const length = Math.hypot(way.x, way.y) || 1
      const [rx, ry] = [way.x / length, way.y / length]
      for (let i = 0; i < 7 && long > 0; i += 1) {
        const far = 34 + i * 26 * long
        const wide = 13 - i * 1.6
        const off = (i % 2 ? 1 : -1) * 5
        const [cx, cy] = [x - rx * far - ry * off, y - ry * far + rx * off]
        tail
          .poly([
            cx + rx * 14,
            cy + ry * 14,
            cx - ry * wide * 0.5,
            cy + rx * wide * 0.5,
            cx - rx * 22,
            cy - ry * 22,
            cx + ry * wide * 0.5,
            cy - rx * wide * 0.5,
          ])
          .fill({ color: OPAL[i % OPAL.length], alpha: 0.95 - i * 0.11 })
          .stroke({ color: "#1c1238", width: 2.5, alpha: 0.7 - i * 0.08 })
      }
    },
  }
}

const RISES = 90

export const fallingStar = secretLook({
  glasses: [star],
  create(piece) {
    const comet = createComet()
    const way = new Graphics()
    const spark = new Graphics({ blendMode: "add" })
    // It has fallen here so often that the air is scratched.
    const [from, to] = [starAt(piece, 0), starAt(piece, 1e6)]
    for (let i = 5; i < 22; i += 1) {
      const part = i / 22
      way
        .circle(mix(from.x, to.x, part), mix(from.y, to.y, part), 3)
        .fill({ color: "#e8dcff", alpha: 0.1 + part * 0.34 })
    }
    const view = new Container({ children: [way, spark, comet.view] })
    let caught: Readonly<{ x: number; y: number }> | null = null
    return {
      view,
      trembling: [],
      told({ what, x, y }) {
        if (what === "found") caught = { x, y }
      },
      draw({ step, hero }, alpha) {
        const time = step + alpha
        const steps = piece.steps + alpha - 1
        const isCaught = piece.state === "caught"
        way.visible = !isCaught
        spark.clear()
        if (isCaught) {
          // Around the head of whoever has it, and up to where it can see all the rooms.
          const part = clamp01(steps / RISES)
          comet.view.visible = !!caught && part < 1
          const round = part * Math.PI * 4
          const x = mix(hero.wasX, hero.x, alpha)
          const y = mix(hero.wasY, hero.y, alpha) - 150
          const up = Math.max(0, part - 0.6) ** 2 * 3600
          comet.place(
            x + Math.sin(round) * 60 * (1 - part * 0.5),
            y - up + Math.cos(round) * 14,
            { x: Math.cos(round), y: up > 0 ? -1 : 0 },
            time,
            up > 0 ? 0.9 : 0.35,
          )
          comet.view.alpha = clamp01((1 - part) * 6)
          return
        }
        const isOn = isFalling(piece.steps)
        comet.view.visible = isOn
        if (isOn) {
          const at = starAt(piece, steps)
          const part = (steps - TWINKLES) / STAR_FALLS
          const [x, y] = [to.x - from.x, to.y - from.y]
          comet.place(at.x, at.y, { x, y }, time, Math.min(1, part * 5))
          comet.view.alpha = clamp01(part * 9) * clamp01((1 - part) * 9)
          return
        }
        if (piece.steps > TWINKLES) return
        const twinkle = Math.sin(clamp01(steps / TWINKLES) * Math.PI)
        const pulse = 0.7 + 0.3 * Math.sin(time * 0.6)
        const [long, thin] = [46 * twinkle * pulse, 5 * twinkle]
        // Where it can be seen, if it begins above the ceiling.
        const [x, y] = [mix(from.x, to.x, 0.2), mix(from.y, to.y, 0.2)]
        spark
          .poly([
            x,
            y - long,
            x + thin,
            y - thin,
            x + long,
            y,
            x + thin,
            y + thin,
            x,
            y + long,
            x - thin,
            y + thin,
            x - long,
            y,
            x - thin,
            y - thin,
          ])
          .fill({ color: opalTint(time * 3), alpha: 0.95 })
      },
      lights() {
        const isOn = isFalling(piece.steps) && piece.state !== "caught"
        const { x, y } = starAt(piece, piece.steps)
        return [opalLight(x, y, isOn ? 0.7 : 0.16, piece.steps * 3, 380)]
      },
    }
  },
})
