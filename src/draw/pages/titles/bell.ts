import { Container, Graphics } from "pixi.js"
import { line, wash } from "@/src/draw/glass/brush"
import type { Glass } from "@/src/draw/glass/paintPart"
import { createPart } from "@/src/draw/glass/part"
import { box, ellipse } from "@/src/draw/glass/shapes"
import { smoothFrom } from "@/src/draw/between"
import { STAGE_WIDTH } from "@/src/draw/size"
import { bandOf, PARAPET, STRUCK } from "../plates/titles/bell"
import type { PictureTitle } from "./picture"

/** From one toll to the next, in seconds: the clapper goes from side to side. */
const TOLL = 4.6
/** How fast the light runs out, in pixels a second. */
const SPEED = 420
const FIRST = 0.9

/** The clapper hangs from high up in the bell. All that is seen is its end. */
const HANGS = { x: 960, y: 180 }
const BALL = STRUCK.y + 40 - HANGS.y
const clapper: Glass = [
  {
    points: ellipse(0, BALL, 46, 46, 32),
    colors: ["#e39a35"],
    light: 1.05,
    painted: {
      deep: "#8a3a44",
      high: "#ffe07a",
      round: 30,
      strokes: [
        wash([10, BALL - 30, 28, BALL - 14, 32, BALL + 4], 8, 0.5, "#fff0a8"),
        line([-44, BALL + 8, 0, BALL + 20, 44, BALL + 8], 3, {
          paint: "#6a2e2a",
          width: [3],
          strength: 0.7,
        }),
      ],
    },
  },
]

const ROPE = { x: 1690, top: -140, long: 800 }
const SIZE = 1.25
/** Its feet are this far below the place where it is drawn. */
const FEET = 6 * SIZE
const rope: Glass = [
  {
    points: box(-8, 0, 16, ROPE.long + FEET + 8),
    colors: ["#e8c48a", "#d8b078"],
    cut: (x, y) => Math.floor((y + x * 1.2) / 24) + 40,
    outer: 4,
    inner: 2.4,
    painted: { deep: "#8a5a6a", high: "#fff0c0", round: 7 },
  },
  {
    // The knot that one stands on
    points: ellipse(0, ROPE.long + FEET + 20, 34, 20, 28),
    colors: ["#e8c48a"],
    cut: (x, y) => Math.floor((y + x * 0.9) / 17) + 90,
    outer: 5,
    inner: 2.4,
    painted: { deep: "#8a5a6a", high: "#fff0c0", round: 14 },
  },
]

/** One bell as large as the sky. As it is struck, light runs out from it. */
export const bell: PictureTitle = {
  place: { x: 960, y: PARAPET + 78, side: "middle", most: 1500 },
  create(heroOf) {
    const swinging = new Container({
      ...HANGS,
      children: [createPart(clapper).view],
    })
    // Whoever rings it is as small as anybody would be, and is lifted off the ground.
    const hero = heroOf(0)
    hero.position.set(-4, ROPE.long)
    hero.scale.set(-SIZE, SIZE)
    const ringer = new Container({
      x: ROPE.x,
      children: [createPart(rope).view, hero],
    })
    // Nothing of the clapper is seen before the bell.
    const below = new Graphics()
      .rect(0, STRUCK.y - 60, STAGE_WIDTH, 300)
      .fill("white")
      .poly(bandOf(STRUCK.y - 80, 790, 10))
      .cut()
    swinging.mask = below
    const view = new Container({ children: [below, swinging, ringer] })
    let tolls = 0
    return {
      view,
      draw({ time, glow }) {
        const since = time - FIRST
        if (since >= tolls * TOLL) {
          const from = STRUCK
          if (tolls === 0) {
            glow.turn("wall", 0.6)
            glow.turn("sky", 0.84, { from, speed: 900, flash: 0.8 })
            glow.turn("gold", 1, { from, speed: 900, flash: 0.5 })
            glow.turn("bell", 0.9, { from, speed: 700 })
            glow.turn("name", 1, { from: { x: 560, y: 400 }, speed: 800 })
          } else {
            glow.flash("sky", { from, speed: SPEED, flash: 0.75 })
            glow.flash("gold", { from, speed: SPEED, flash: 0.45 })
          }
          tolls += 1
        }
        // At its farthest as it strikes
        const swing = Math.cos((since / TOLL) * Math.PI)
        const grown = smoothFrom(0, 1, time)
        swinging.rotation = swing * 0.2 * grown
        ringer.y = ROPE.top + swing * 58 * grown
        ringer.rotation = Math.sin((since / TOLL) * Math.PI) * 0.035
        const age = since - Math.max(0, tolls - 1) * TOLL
        const struck = since < 0 ? 0 : Math.exp(-age * 0.9)
        return [
          {
            x: STRUCK.x + swing * -110,
            y: STRUCK.y + 20,
            reach: 760,
            color: [1, 0.78, 0.42],
            strength: 0.35 + 0.75 * struck,
          },
          {
            x: 1500,
            y: 120,
            reach: 800,
            color: [0.6, 0.7, 1],
            strength: 0.4,
          },
        ]
      },
    }
  },
}
