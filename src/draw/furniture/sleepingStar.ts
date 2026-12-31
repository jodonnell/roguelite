import { Container } from "pixi.js"
import { STAR, STAR_STEPS, STAR_TIRES } from "@/src/sim/furniture/sleepingStar"
import { fan } from "../glass/cuts"
import { EYE_LIGHT, lampEye } from "../glass/gaze"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse, limb } from "../glass/shapes"
import { createSpring } from "../spring"
import type { FurnitureLook } from "./figure"

const POINTS = 5
const outline = (big: number, small: number) =>
  Array.from({ length: POINTS * 2 }, (_, i) => {
    const turn = (i / (POINTS * 2)) * Math.PI * 2 - Math.PI / 2
    const far = i % 2 ? small : big
    return [Math.cos(turn) * far, Math.sin(turn) * far]
  }).flat()

const bodyOf = (colors: readonly string[], light: number): Glass => [
  {
    points: outline(STAR + 8, STAR * 0.62),
    colors,
    light,
    outer: 4.6,
    inner: 2.2,
    cut: fan(0, 0, 5),
    painted: { deep: "#5a3a8c", high: "#fffbe0", round: 9, depth: 0.6 },
  },
]
const dull = bodyOf(["#9c9ad4", "#aaa8e0", "#908ec8"], 0.86)
const bright = bodyOf(["#ffe27a", "#ffd45c", "#fff0a8"], 1.4)
const lids: Glass = [
  ...[-1, 1].map((way) => ({
    points: limb([way * 4, 0, way * 11, 6, way * 18, 0], [2, 2.8, 2]),
    colors: ["#1c1440"],
    light: 0.3,
    outer: 1.2,
  })),
  {
    // It sleeps with its mouth open.
    points: ellipse(0, 14, 4, 5, 12),
    colors: ["#1c1440"],
    light: 0.3,
    outer: 1,
  },
]
const eye = lampEye(
  {
    x: 0,
    y: 0,
    size: 8,
    color: EYE_LIGHT,
    high: "#fff8c0",
    inward: 1,
    dark: "#4a2a6c",
  },
  "wide",
)

/** A star with its eyes shut. Touch it, and it remembers what it is for. */
export const sleepingStar: FurnitureLook = {
  glasses: [dull, bright, lids, eye],
  create(piece) {
    const halo = createHalo(bright, 52)
    halo.blendMode = "add"
    const [off, on] = [dull, bright].map((glass) => createPart(glass).view)
    const shut = createPart(lids).view
    const open = new Container({
      children: [-1, 1].map((way) => {
        const one = createPart(eye).view
        one.position.set(way * 10, 1)
        return one
      }),
    })
    const body = new Container({ children: [off, on, shut, open] })
    const view = new Container({ children: [halo, body] })
    const jump = createSpring(0, { stiffness: 0.14, damping: 0.86 })
    let lit = 0
    return {
      view,
      step() {
        jump.step(0)
        lit += (Number(piece.state !== "") - lit) * 0.2
      },
      told({ what }) {
        if (what === "wakes") jump.kick(0.22)
        if (what === "all") jump.kick(0.4)
      },
      draw({ step }, alpha) {
        const time = step + alpha + piece.id * 37
        const tired =
          piece.state === "awake" && piece.steps > STAR_STEPS - STAR_TIRES
        const blink = tired ? 0.62 + 0.38 * Math.sin(time / 5) : 1
        view.position.set(
          piece.homeX,
          piece.homeY - STAR + Math.sin(time / 40) * 5,
        )
        on.alpha = lit * blink
        halo.alpha = lit * blink * (0.5 + 0.12 * Math.sin(time / 13))
        halo.tint = 0xffd98a
        open.visible = piece.state !== "" && !(tired && time % 60 < 14)
        shut.visible = !open.visible
        body.rotation = lit * Math.sin(time / 26) * 0.22 + jump.now()
        // It breathes as long as it sleeps.
        const breath = (1 - lit) * Math.sin(time / 33) * 0.04
        body.scale.set(0.92 + lit * 0.16 + breath + Math.abs(jump.now()) * 0.5)
      },
      lights: () => [
        {
          x: piece.homeX,
          y: piece.homeY - STAR,
          reach: 260,
          strength: 0.12 + lit * 0.7,
          color: [1, 0.84, 0.5] as const,
        },
      ],
    }
  },
}
