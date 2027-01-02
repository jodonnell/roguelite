import { Container, Graphics } from "pixi.js"
import { BAR, sprungPart } from "@/src/sim/furniture/mouseTrap"
import { createPart } from "../glass/part"
import type { Glass } from "../glass/paintPart"
import { box, oval, slices } from "../things/shapes"
import { drawCrumbs } from "../danger/tells"
import type { FurnitureLook } from "./figure"

const WIRE = ["#c8ced8", "#aab2c2", "#d8dee6"]
/** The bar, from its spring at 0 to the left, with the bend at its end. */
const bar: Glass = [
  {
    points: box(-BAR + 8, -13, BAR - 8, 26),
    colors: WIRE,
    isSharp: true,
    light: 0.84,
    outer: 6,
    cut: (x) => Math.floor(-x / 60),
  },
  {
    points: [-BAR, -34, -BAR + 30, -34, -BAR + 30, 34, -BAR, 34],
    colors: WIRE,
    isSharp: true,
    light: 0.9,
    outer: 6,
    cut: (_, y) => (y < 0 ? 0 : 1),
  },
]
const spring: Glass = [-60, -36, -12, 12, 36, 60].map((x, i) => ({
  points: oval(x, -26, 17, 33),
  colors: [WIRE[i % 3]],
  light: 0.76,
  outer: 5.5,
  cut: (px: number) => (px < x ? 0 : 1),
}))
/** A tongue of brass, and a piece of old cheese with a bite out of it. */
const bait: Glass = [
  {
    points: [-54, -10, 54, -10, 46, 0, -46, 0],
    colors: ["#d8a03a", "#c89030"],
    isSharp: true,
    light: 0.8,
    outer: 5,
    cut: slices(2),
  },
]
export const mouseTrap: FurnitureLook = {
  glasses: [bar, spring, bait],
  create(piece) {
    const crumbs = new Graphics()
    const rod = createPart(bar).view
    const coil = createPart(spring).view
    const tongue = createPart(bait).view
    const view = new Container({ children: [crumbs, tongue] })
    const front = new Container({ children: [rod, coil] })
    tongue.position.set(piece.x, piece.y)
    coil.position.set(piece.x, piece.y)
    rod.position.set(piece.x, piece.y - 22)
    return {
      view,
      front,
      draw(_, alpha) {
        const steps = piece.steps + alpha
        const isCreaking = piece.state === "creaks"
        const part = sprungPart({ ...piece, steps })
        // It strains against its catch, more and more.
        const strain = isCreaking
          ? Math.sin(steps * 1.9) * 0.006 * (1 + steps / 14) +
            Math.min(0.2, steps * 0.006)
          : 0
        rod.rotation = part * Math.PI + strain
        coil.scale.x = 1 + (isCreaking ? Math.sin(steps * 1.9) * 0.04 : 0)
        crumbs.clear()
        if (!isCreaking) return
        // Rust falls from it along its whole length.
        drawCrumbs(
          crumbs,
          {
            left: piece.x - BAR,
            right: piece.x,
            top: piece.y - 30 - Math.sin(strain) * BAR,
            bottom: piece.y,
          },
          Math.min(1, steps / 40),
          steps,
          ["#c8ced8", "#c89030"],
        )
      },
      lights: () =>
        piece.state === "creaks"
          ? [
              {
                x: piece.x,
                y: piece.y - 120,
                reach: 520,
                color: [1, 0.72, 0.4],
                strength: 0.8,
              },
            ]
          : [],
    }
  },
}
