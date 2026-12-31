import { Container } from "pixi.js"
import { eyes } from "../foes/pieces"
import { shards } from "../glass/cuts"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse, limb } from "../glass/shapes"
import { glowing, popIn, SCALE, type SpellLook } from "./look"

const GREENS = ["#8fe05a", "#5fbf3a", "#b8f07a"]
const GOLD = ["#ffcf4a", "#ffe89a"]

/** The leaves around it, and the tight head with a face that expects nothing good. */
const headAt = (y: number): Glass => [
  {
    points: [
      -40,
      y + 2,
      -48,
      y - 20,
      -38,
      y - 38,
      -26,
      y - 30,
      -10,
      y - 12,
      -14,
      y + 8,
    ],
    colors: ["#3f9a34", "#5fbf3a"],
    light: 1.05,
    outer: 4.2,
    cut: (px, py) => (py + px * 0.4 < y - 28 ? 0 : 1),
  },
  {
    points: [
      40,
      y + 2,
      48,
      y - 20,
      38,
      y - 38,
      26,
      y - 30,
      10,
      y - 12,
      14,
      y + 8,
    ],
    colors: ["#5fbf3a", "#3f9a34"],
    light: 1.05,
    outer: 4.2,
    cut: (px, py) => (py - px * 0.4 < y - 28 ? 0 : 1),
  },
  {
    points: ellipse(0, y - 23, 34, 31),
    colors: GREENS,
    light: 1.35,
    outer: 4.5,
    inner: 2.4,
    cut: shards(26, 5),
  },
  {
    points: limb([0, y - 50, 3, y - 38, -2, y - 30], [2.4, 2, 1]),
    colors: ["#e8ffc0"],
    light: 1.4,
    outer: 1.4,
  },
  ...eyes(
    {
      at: [
        [-13, y - 22],
        [13, y - 22],
      ],
      size: 10,
    },
    "calm",
  ),
  {
    points: limb([-7, y - 7, 0, y - 9, 8, y - 6], [1.8, 2, 1.8]),
    colors: ["#1c4a1c"],
    light: 0.4,
    outer: 0.8,
  },
]
const head = headAt(0)

/** Its foot is at 0, 0, and it is as high as `COIL` when nothing pulls at it. */
const COIL = 26
const coil: Glass = [
  {
    points: limb([-19, -3, 19, -3], [5.5, 5.5]),
    colors: GOLD,
    light: 1.3,
    outer: 2,
  },
  {
    points: limb(
      [-17, -6, 17, -10, -17, -15, 17, -19, -15, -24],
      [3.8, 3.8, 3.8],
    ),
    colors: GOLD,
    light: 1.4,
    outer: 2,
    isSharp: true,
  },
]

const sprout: Glass = [
  {
    points: [-3, 0, -5, -12, -24, -20, -28, -34, -10, -28, 0, -14],
    colors: ["#8fe05a"],
    light: 1.3,
    outer: 4,
  },
  {
    points: [3, 0, 5, -14, 22, -24, 28, -40, 10, -32, 0, -16],
    colors: ["#b8f07a"],
    light: 1.3,
    outer: 4,
  },
]

export const springCabbage: SpellLook = {
  emblem: headAt(26),
  colors: [...GREENS, "#ffcf4a"],
  light: [0.55, 1, 0.35],
  pictures: [head, coil, sprout],
  create() {
    const seedling = createPart(sprout).view
    const spring = createPart(coil).view
    const cabbage = glowing(head, "#b8f07a", 16)
    const inner = new Container({ children: [seedling, spring, cabbage] })
    inner.scale.set(SCALE)
    let thrown = 0
    let since = 1000
    let last = 0
    return {
      view: new Container({ children: [inner] }),
      draw({ look, count }, time) {
        const isGrown = look === "grown"
        seedling.visible = !isGrown
        spring.visible = cabbage.visible = isGrown
        if (!isGrown) {
          const shiver = Math.sin(time * 1.3) * 0.08
          seedling.scale.set(popIn(time, 12) * (1 - shiver))
          return
        }
        if (count !== thrown) since = 0
        else since += Math.max(0, time - last)
        thrown = count
        last = time
        // It wobbles for a long time after it has thrown somebody.
        const swing = Math.exp(-since / 16) * Math.cos(since * 0.55)
        const breath = Math.sin(time * 0.09) * 0.07
        const high = popIn(time, 10) * (1 + breath + swing * 1.4)
        spring.scale.y = Math.max(0.3, high)
        cabbage.y = -COIL * spring.scale.y
        cabbage.rotation = Math.sin(time * 0.06) * 0.06 + swing * 0.12
        cabbage.scale.set(1 + swing * 0.08, 1 - swing * 0.08)
      },
    }
  },
}
