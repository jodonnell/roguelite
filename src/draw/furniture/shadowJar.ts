import { Container, Graphics } from "pixi.js"
import { JAR, LAMP } from "@/src/sim/furniture/shadowJar"
import { line, wash } from "../glass/brush"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box, limb } from "../glass/shapes"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"
import { GILT, MILK } from "../secrets/paint"

const W = JAR.width / 2
const H = JAR.height
/** How long the shadow is, and how much further it is than the jar is high. */
const LEANS = 0.8
const SHADE = "#130a30"

/** Hangs at 0 from an arm, with the wall to its right. */
const lamp: Glass = [
  {
    points: limb([44, 26, 40, -38, 20, -54, 0, -46, 0, -32], [5, 5, 4, 3]),
    colors: ["#8a6ab0", "#7a5aa0"],
    light: 0.85,
    outer: 4,
    painted: { deep: "#28104c", high: "#e0c0ff", round: 5 },
  },
  {
    points: [-10, -34, 10, -34, 24, -14, -24, -14],
    colors: ["#ffd564", "#ffc23e"],
    isSharp: true,
    light: 1,
    outer: 4.5,
    painted: GILT,
  },
  {
    points: [-20, -14, 20, -14, 15, 20, -15, 20],
    colors: [OPAL[3], OPAL[1], OPAL[0]],
    isSharp: true,
    light: 1.5,
    outer: 4.5,
    inner: 2.4,
    cut: (x) => Math.floor((x + 30) / 13),
    painted: {
      ...MILK,
      strokes: [wash([0, -10, 0, 16], 12, 0.6, "light")],
    },
  },
  {
    points: box(-18, 19, 36, 8),
    colors: ["#ffc23e"],
    isSharp: true,
    light: 1,
    outer: 4,
    painted: GILT,
  },
]
/** Where its light falls on the wall, brighter towards its middle. */
const POOL = { wide: 215, high: 112, rings: 16 }
const createPool = () => {
  const pool = new Graphics({ blendMode: "add" })
  for (let i = POOL.rings; i > 0; i -= 1) {
    const part = i / POOL.rings
    pool
      .ellipse(0, 0, POOL.wide * part, POOL.high * part)
      .fill({ color: "#ffd890", alpha: 0.026 })
  }
  return pool
}
/** The splinters that are to be seen once they are somewhere. */
const shard: Glass = [
  {
    points: [-15, 0, -9, -15, 3, -20, 14, -7, 11, 0],
    colors: OPAL,
    isSharp: true,
    light: 1.05,
    outer: 3.4,
    cut: (x) => (x < 0 ? 0 : 1),
    painted: { ...MILK, strokes: [line([-8, -10, 6, -14], 2)] },
  },
]

/** The outline of a pot with a lid and two ears, from its foot at 0 upwards. */
const JAR_OUTLINE = [
  -W * 0.62,
  0,
  -W * 0.96,
  -H * 0.22,
  -W,
  -H * 0.46,
  -W * 0.8,
  -H * 0.66,
  -W * 0.5,
  -H * 0.76,
  -W * 0.62,
  -H * 0.84,
  -W * 0.2,
  -H * 0.9,
  -W * 0.16,
  -H,
  W * 0.16,
  -H,
  W * 0.2,
  -H * 0.9,
  W * 0.62,
  -H * 0.84,
  W * 0.5,
  -H * 0.76,
  W * 0.8,
  -H * 0.66,
  W,
  -H * 0.46,
  W * 0.96,
  -H * 0.22,
  W * 0.62,
  0,
]

export const shadowJar = secretLook({
  glasses: [lamp, shard],
  create(piece) {
    const way = piece.vx || 1
    const light = createPart(lamp).view
    light.position.set(way * LAMP.aside, -LAMP.high)
    light.scale.x = way
    const glow = createHalo(lamp.slice(2, 3), 40)
    glow.blendMode = "add"
    const wall = createPool()
    wall.position.set(-way * 26, -88)
    // Away from the lamp, up the wall
    const shade = new Graphics()
      .poly(
        JAR_OUTLINE.map((value, i) =>
          i % 2
            ? value * 1.3
            : value * 1.2 - way * (-JAR_OUTLINE[i + 1] / H) * H * LEANS,
        ),
      )
      .fill({ color: SHADE, alpha: 0.86 })
    /** What is there, for as long as it rings. */
    const rim = new Graphics({ blendMode: "add" })
      .poly(JAR_OUTLINE)
      .stroke({ color: "#ffffff", width: 5 })
    const shards = [-34, -8, 22, 44].map((x, i) => {
      const one = createPart(shard).view
      one.position.set(x, 0)
      one.scale.set((i % 2 ? -1 : 1) * (0.75 + i * 0.12), 0.75 + i * 0.12)
      return one
    })
    const lampPart = new Container({ children: [glow] })
    lampPart.position.copyFrom(light.position)
    const pieces = new Container({ children: shards })
    const view = new Container({
      children: [wall, shade, rim, pieces, lampPart, light],
    })
    view.position.set(piece.x, piece.y)
    let rings = 0
    return {
      view,
      trembling: [shade],
      told({ what }) {
        if (what === "clinks") rings = 30
      },
      step() {
        rings = Math.max(0, rings - 1)
      },
      draw({ step }, alpha) {
        const time = step + alpha
        const isBroken = piece.state === "broken"
        const sway = Math.sin(time / 46) * 0.05
        light.rotation = sway
        shade.visible = !isBroken
        // The lamp swings a little, and so does what it throws.
        shade.skew.x = sway * 0.8 + Math.sin(rings) * rings * 0.004
        rim.visible = rings > 0 && !isBroken
        rim.alpha = rings / 30
        rim.tint = opalTint(time * 6)
        pieces.visible = isBroken
        wall.alpha = 1 + Math.sin(time / 23) * 0.06
        glow.tint = opalTint(time)
        glow.alpha = 0.6
      },
      lights: () => [
        opalLight(
          piece.x + way * LAMP.aside * 0.5,
          piece.y - LAMP.high * 0.7,
          0.42,
          piece.steps,
          360,
        ),
      ],
    }
  },
})
