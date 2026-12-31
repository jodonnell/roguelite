import { Container } from "pixi.js"
import { placeOf } from "../between"
import { disc } from "../foes/pieces"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { createSpring } from "../spring"
import type { QuirkLook } from "./look"

const IRON = ["#cfd9e8", "#a9b6cc"]
const cut = (x: number) => (x < 0 ? 0 : 1)

const spoon: Glass = [
  {
    points: [-4, -3, 26, -3, 27, 3, -4, 4],
    colors: IRON,
    isSharp: true,
    outer: 3.5,
    light: 1.1,
  },
  disc(-13, 0, 12, 8.5, IRON[0], { outer: 3.5, light: 1.2 }),
]
const key: Glass = [
  {
    points: [
      -4, -3, 24, -3, 24, 10, 18, 10, 18, 4, 13, 4, 13, 9, 7, 9, 7, 3, -4, 3,
    ],
    colors: ["#ffcf4a"],
    isSharp: true,
    outer: 3.5,
    light: 1.1,
  },
  disc(-11, 0, 10, 10, "#ffcf4a", { outer: 3.5, light: 1.2 }),
  disc(-11, 0, 4, 4, "#3a2a50", { outer: 2, light: 0.5 }),
]
const horseshoe: Glass = [
  {
    points: [
      -17, 16, -20, -4, -12, -17, 0, -21, 12, -17, 20, -4, 17, 16, 8, 16, 10,
      -2, 5, -9, 0, -11, -5, -9, -10, -2, -8, 16,
    ],
    colors: IRON,
    outer: 4,
    light: 1.1,
    cut,
  },
]
const pan: Glass = [
  {
    points: [10, -4, 42, -4, 42, 4, 10, 4],
    colors: ["#8a94ac"],
    isSharp: true,
    outer: 3.5,
  },
  disc(0, 0, 18, 18, "#8a94ac", { outer: 4, light: 0.95, cut }),
  disc(0, 0, 11, 11, "#b9c4d8", { outer: 2.5, light: 1.05 }),
]
const nail: Glass = [
  {
    points: [-15, -3, 9, -2.5, 16, 0, 9, 2.5, -15, 3],
    colors: IRON,
    isSharp: true,
    outer: 3,
    light: 1.2,
  },
  {
    points: [-19, -7, -14, -7, -14, 7, -19, 7],
    colors: IRON,
    isSharp: true,
    outer: 3,
    light: 1.2,
  },
]

/** Where each sticks, with the feet at 0, 0 and the hero looking to the right. */
const STUCK: readonly Readonly<{
  glass: Glass
  x: number
  y: number
  turn: number
}>[] = [
  { glass: pan, x: -31, y: -62, turn: 2.2 },
  { glass: spoon, x: 23, y: -34, turn: -0.9 },
  { glass: horseshoe, x: -25, y: -112, turn: -0.5 },
  { glass: key, x: -10, y: -28, turn: 0.5 },
  { glass: nail, x: 34, y: -76, turn: 1.9 },
]
const SIZE = 0.92

export const magnetic: QuirkLook = ({ burst, ring }) => {
  const items = STUCK.map((item) => {
    const { view } = createPart(item.glass)
    view.scale.set(SIZE)
    const swing = createSpring(0, { stiffness: 0.16, damping: 0.86 })
    return { ...item, view, swing }
  })
  const before = new Container({ children: items.map(({ view }) => view) })

  return {
    before,
    step({ hero, events, freeze }) {
      for (const event of events) {
        const { type, x, y } = event
        if (type === "land" || type === "slam")
          for (const { swing } of items) swing.kick(0.14)
        if (type === "heroHurt") {
          // They come off, and are back on it at once.
          burst(
            { x, y: y - 60 },
            { count: 9, colors: IRON, speed: 10, size: 23 },
          )
          for (const { swing } of items) swing.kick(0.8)
        }
        if (type === "coin") {
          ring({ x: hero.x, y: hero.y - 66 }, 44, ["#cfe6ff", "#ffe08a"])
          for (const { swing } of items) swing.kick(0.05)
        }
      }
      if (freeze > 0) return
      items.forEach(({ swing }, i) =>
        swing.step(hero.vx * -0.025 + hero.vy * 0.012 * (i % 2 ? 1 : -1)),
      )
    },
    draw({ hero, ending }, alpha) {
      const { x, y } = placeOf(hero, alpha)
      before.visible = ending !== "fallen"
      before.position.set(x, y)
      before.scale.x = hero.facing
      for (const { view, swing, x: left, y: top, turn } of items) {
        const by = swing.now() * hero.facing
        view.position.set(left - by * 9, top)
        view.rotation = turn + by
      }
    },
  }
}
