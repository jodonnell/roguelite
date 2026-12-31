import { Container } from "pixi.js"
import { HANDFULS } from "@/src/sim/flour"
import type { MillerKnack } from "@/src/sim/heroes/knacks/miller"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"

/** A sack that stands a little askew, tied up at its neck. */
const sack: Glass = [
  {
    points: [
      -20, 24, -25, 4, -18, -16, -8, -22, 8, -22, 18, -16, 26, 4, 20, 24, 0, 27,
    ],
    colors: ["#c99a5a", "#dcb27a", "#b9874a"],
    light: 1.1,
    cut: (x) => (x < -7 ? 0 : x < 9 ? 1 : 2),
  },
  {
    points: [-9, -22, -15, -34, -4, -31, 3, -36, 8, -31, 16, -33, 9, -22],
    colors: ["#dcb27a"],
    outer: 4,
  },
  {
    points: [-11, -25, 11, -25, 11, -19, -11, -19],
    colors: ["#5fa03c"],
    isSharp: true,
    outer: 3,
  },
]
const puff = (color: string, light: number): Glass => [
  {
    points: [
      -20, 10, -25, -2, -16, -10, -9, -20, 4, -19, 11, -12, 22, -9, 25, 4, 18,
      13, 4, 15, -8, 14,
    ],
    colors: [color, "#fffaf0"],
    light,
    outer: 4.5,
    cut: (x, y) => (x + y * 0.5 < -2 ? 1 : 0),
  },
]
const full = puff("#ffe2ae", 1.7)
const hollow = puff("#3a3350", 0.55)

export const gaugePictures = [sack, full, hollow]

const SCALE = 0.68
const APART = 29
/** For so many steps a new handful is larger, and one that is missed shakes. */
const POP_STEPS = 14

/** The flour that is left: a sack, and a puff for each handful. */
export const createGauge = () => {
  const bag = createPart(sack).view
  bag.position.set(-33, 0)
  bag.scale.set(0.8)
  const puffs = Array.from({ length: HANDFULS }, (_, i) => {
    const empty = createPart(hollow).view
    const halo = createHalo(full, 12)
    halo.tint = "#ffe9b0"
    halo.alpha = 0.6
    const flour = new Container({ children: [halo, createPart(full).view] })
    const view = new Container({ children: [empty, flour] })
    view.position.set(4 + i * APART, 3)
    view.scale.set(SCALE)
    return { view, flour, since: 100 }
  })
  let had = HANDFULS
  let sinceEmpty = 100
  const view = new Container({
    children: [bag, ...puffs.map((one) => one.view)],
    y: -16,
  })
  return {
    view,
    step({ handfuls }: MillerKnack, isMissed: boolean) {
      puffs.forEach((one, i) => {
        one.since += 1
        if (i >= had && i < handfuls) one.since = 0
      })
      had = handfuls
      sinceEmpty = isMissed ? 0 : sinceEmpty + 1
    },
    draw({ handfuls, grist }: MillerKnack) {
      const left = Math.max(0, 1 - sinceEmpty / POP_STEPS)
      bag.rotation = 0.06 + Math.sin(sinceEmpty * 1.3) * left * 0.3
      puffs.forEach(({ view, flour, since }, i) => {
        const part = i < handfuls ? 1 : i === handfuls ? grist : 0
        flour.visible = part > 0
        // What is not a handful yet is small and pale.
        flour.scale.set(part === 1 ? 1 : 0.25 + 0.5 * part)
        flour.alpha = part === 1 ? 1 : 0.65
        const pop = Math.max(0, 1 - since / POP_STEPS)
        view.scale.set(SCALE * (1 + pop * 0.5))
      })
    },
  }
}
