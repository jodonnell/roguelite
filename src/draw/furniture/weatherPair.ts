import { Container, Graphics } from "pixi.js"
import {
  BEAM_UP,
  BROLLY,
  CONE,
  coupleOf,
  OUT,
  PLANK,
} from "@/src/sim/furniture/weatherPair"
import { CELL } from "@/src/sim/grid"
import { mix } from "../between"
import { fan, strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import type { Glass, Shape } from "../glass/paintPart"
import { box, limb } from "../glass/shapes"
import { oval, slices } from "../things/shapes"
import { withEyes } from "./dimmed"
import type { FurnitureLook } from "./figure"
import { lip } from "./lip"

const WOOD = ["#8a6448", "#966e50", "#7c583e"]
const FACE = ["#e8b890"]
const INK = ["#2a2440"]
const { half: B, high: HIGH } = BROLLY

const eyes = (x: number, y: number): Shape[] =>
  [-8, 8].map((aside) => ({
    points: oval(x + aside, y, 3.6, 4.6, 8),
    colors: INK,
    light: 0.3,
    outer: 0,
  }))
const plank: Glass = [
  {
    points: box(-PLANK + 2, 12, PLANK * 2 - 4, 24),
    colors: WOOD,
    isSharp: true,
    light: 0.6,
    outer: 6,
    cut: strips(0, 62),
  },
  lip(-PLANK, PLANK),
]
/** What it is all fixed to. It goes through the house. */
const rod: Glass = [
  {
    points: box(-OUT, 34, OUT * 2, 11),
    colors: ["#a07c44"],
    isSharp: true,
    light: 0.56,
    outer: 5,
    cut: strips(0, 90),
  },
]
const brolly = (colors: readonly string[], edge: readonly string[]): Glass => [
  {
    points: limb([10, -HIGH + 14, 10, -62], [4]),
    colors: ["#6a4c3c"],
    isSharp: true,
    light: 0.5,
    outer: 4,
  },
  {
    points: [
      -B + 4,
      -HIGH + 62,
      -B + 16,
      -HIGH + 30,
      -B + 44,
      -HIGH + 9,
      B - 44,
      -HIGH + 9,
      B - 16,
      -HIGH + 30,
      B - 4,
      -HIGH + 62,
      B * 0.66,
      -HIGH + 48,
      B * 0.33,
      -HIGH + 60,
      0,
      -HIGH + 47,
      -B * 0.33,
      -HIGH + 60,
      -B * 0.66,
      -HIGH + 48,
    ],
    colors,
    light: 0.84,
    outer: 7,
    cut: fan(0, -HIGH - 120, 34),
  },
  {
    points: oval(0, -HIGH + 13, 9, 6),
    colors: edge,
    light: 0.8,
    outer: 4,
  },
  lip(-B, B, -HIGH + 1),
]
/** A man in a long coat and a scarf, who expected as much. */
const him: Glass = [
  ...[-15, 13].map((x): Shape => ({
    points: [x - 11, 0, x - 11, -15, x + 7, -16, x + 15, -6, x + 14, 0],
    colors: ["#7a90c8"],
    light: 0.5,
    outer: 5,
  })),
  {
    points: [-31, -12, -28, -56, -18, -78, 18, -78, 28, -56, 32, -12],
    colors: ["#84b8a4", "#92c6b0", "#76a894"],
    light: 0.8,
    outer: 6.5,
    cut: strips(Math.PI / 2, 24),
  },
  {
    points: oval(0, -92, 22, 21, 14),
    colors: FACE,
    light: 0.95,
    outer: 5,
  },
  ...eyes(-4, -95),
  // Its corners go down, as does his nose.
  {
    points: limb([-14, -79, -4, -84, 7, -79], [2.8]),
    colors: INK,
    isSharp: true,
    light: 0.3,
    outer: 0,
  },
  {
    points: oval(-7, -88, 6, 5),
    colors: ["#d89c78"],
    light: 0.7,
    outer: 3,
  },
  {
    points: [-24, -100, -21, -118, 18, -120, 25, -100],
    colors: ["#7a90c8", "#889ed4"],
    light: 0.54,
    outer: 5.5,
    cut: (x) => (x < 0 ? 0 : 1),
  },
  {
    points: limb([-20, -73, 0, -68, 20, -73], [8]),
    colors: ["#b09ad0", "#9c86bc"],
    light: 0.66,
    outer: 5,
    cut: strips(0, 15),
  },
  {
    points: limb([22, -58, 26, -46, 11, -58], [8, 8, 6]),
    colors: ["#84b8a4"],
    light: 0.64,
    outer: 5,
  },
]
/** A woman in a dress with a wide hem, who told him so. */
const her: Glass = [
  ...[-10, 12].map((x): Shape => ({
    points: [x - 8, 0, x - 7, -13, x + 7, -13, x + 9, 0],
    colors: ["#7a5a90"],
    light: 0.56,
    outer: 4.5,
  })),
  {
    points: [-40, -11, -22, -48, -14, -76, 14, -76, 22, -48, 42, -11, 0, -6],
    colors: ["#e0b45c", "#eac06a", "#d0a44e"],
    light: 0.72,
    outer: 6.5,
    cut: fan(0, -96, 13),
  },
  {
    points: oval(0, -91, 20, 20, 14),
    colors: FACE,
    light: 0.95,
    outer: 5,
  },
  ...eyes(4, -93),
  {
    points: limb([-7, -83, 4, -78, 14, -84], [2.8]),
    colors: INK,
    isSharp: true,
    light: 0.3,
    outer: 0,
  },
  {
    points: [
      -40, -100, -20, -106, -16, -122, 14, -122, 20, -106, 40, -100, 0, -95,
    ],
    colors: ["#e8dcb0", "#dccf9e"],
    light: 0.76,
    outer: 5.5,
    cut: strips(0, 12),
  },
  {
    points: oval(17, -108, 8),
    colors: ["#8a78c8"],
    light: 0.76,
    outer: 3.6,
    cut: slices(5),
  },
  {
    points: limb([18, -62, 24, -50, 11, -60], [7, 7, 5]),
    colors: FACE,
    light: 0.72,
    outer: 4.5,
  },
]
const cone: Glass = [
  {
    points: [
      0, 0, -30, -20, -44, -52, -36, -84, -14, -98, 14, -98, 36, -84, 44, -52,
      30, -20,
    ],
    colors: ["#9a7048", "#a87c52", "#8a623e"],
    light: 0.6,
    outer: 7,
    cut: (x, y) => {
      const row = Math.floor((y + 100) / 19)
      return row * 9 + Math.floor((x + (row % 2) * 12 + 60) / 24)
    },
  },
]
const chain: Glass = [
  {
    points: box(-3, -104, 6, 108),
    colors: ["#a07c44"],
    isSharp: true,
    light: 0.6,
    outer: 3.6,
    cut: (_, y) => Math.floor(y / 11),
  },
]
const drop: Glass = [
  {
    points: limb([5, -22, -5, 18], [2, 4]),
    colors: ["#8ab4e8"],
    light: 0.8,
    outer: 2.4,
  },
]
const ray: Glass = [
  {
    points: [-7, -10, 7, -10, 30, -190, -30, -190],
    colors: ["#ffdf80", "#f4cf68"],
    light: 0.72,
    outer: 0,
    inner: 0,
    cut: (x) => (x < 0 ? 0 : 1),
  },
]
const sun: Glass = [
  {
    points: oval(0, 0, 46, 46, 20),
    colors: ["#ffcf4a", "#ffdf80", "#f0b838"],
    light: 0.96,
    outer: 7,
    cut: slices(10),
  },
]
const cloud: Glass = [
  {
    points: [
      -58, 22, -66, 2, -48, -14, -30, -12, -18, -34, 12, -36, 28, -16, 50, -16,
      62, 4, 54, 22,
    ],
    colors: ["#7c88b0", "#8894bc", "#707ca4"],
    light: 0.62,
    outer: 7,
    cut: strips(0.2, 30),
  },
]
const his = brolly(["#8a80dc", "#988eea", "#7a70cc"], ["#e0b45c"])
const hersOver = brolly(["#e8c878", "#58a0a0"], ["#8a78c8"])

/** From 0 to 1, without any order that one would see. */
const scatter = (i: number) => {
  const value = Math.sin(i * 12.9898 + 4) * 43_758.5453
  return value - Math.floor(value)
}
const DROPS = 60
const RAYS = 8

export const weatherPair: FurnitureLook = withEyes({
  glasses: [
    plank,
    rod,
    his,
    hersOver,
    him,
    her,
    cone,
    chain,
    drop,
    ray,
    sun,
    cloud,
  ],
  create(piece) {
    const { homeX, homeY } = piece
    const y = homeY - BEAM_UP
    const person = (body: Glass, over: Glass) => {
      const top = createPart(over).view
      const one = createPart(body).view
      one.scale.set(1.2)
      const view = new Container({
        children: [createPart(plank).view, top, one],
      })
      view.y = y
      return { view, one, top }
    }
    const man = person(him, his)
    const woman = person(her, hersOver)
    const beam = createPart(rod).view
    beam.y = y
    // Whoever is inside of the house isn't seen.
    const shown = new Graphics()
      .rect(homeX - 14 * CELL, y - 5 * CELL, 11 * CELL, 8 * CELL)
      .rect(homeX + 3 * CELL, y - 5 * CELL, 11 * CELL, 8 * CELL)
      .fill("#ffffff")
    const couple = new Container({ children: [beam, man.view, woman.view] })
    couple.mask = shown
    const weight = new Container({
      children: [createPart(chain).view, createPart(cone).view],
    })
    weight.children[0].y = -94
    weight.pivot.y = -CONE.high
    weight.position.set(homeX, homeY - CONE.high)
    // The weather itself, in the round window under the ridge
    const beams = Array.from({ length: RAYS }, (_, i) => {
      const part = createPart(ray).view
      part.rotation = (i / RAYS) * Math.PI * 2
      part.scale.set(0.34)
      return part
    })
    const day = new Container({ children: [...beams, createPart(sun).view] })
    const grey = createPart(cloud).view
    const sky = new Container({ children: [day, grey] })
    sky.position.set(homeX, y - 14.6 * CELL)
    const drops = Array.from({ length: DROPS }, (_, i) => {
      const part = createPart(drop).view
      // It rains on both sides of the house, and not in it.
      const side = i % 2 ? 1 : -1
      return {
        part,
        x: homeX + side * (3.4 + scatter(i) * 9) * CELL,
        from: scatter(i + 0.5) * 100,
      }
    })
    const view = new Container({
      children: [...drops.map(({ part }) => part), shown, couple, weight, sky],
    })
    let swing = 0
    let speed = 0
    return {
      view,
      trembling: [weight],
      told({ what }) {
        if (what === "turns") speed += 0.14
      },
      step() {
        speed += -swing * 0.02
        speed *= 0.97
        swing += speed
      },
      draw(run, alpha) {
        const time = run.step + alpha
        const turn = mix(piece.wasTurn, piece.turn, alpha)
        const at = coupleOf(piece, turn)
        const hurry = piece.state === "turns" ? Math.sin(time * 0.7) * 3 : 0
        man.view.x = at.his
        woman.view.x = at.hers
        beam.x = (at.his + at.hers) / 2
        // He holds on to it, and she looks up at the sky.
        man.one.rotation = Math.sin(time / 37) * 0.03 + hurry * 0.02
        woman.one.rotation = Math.sin(time / 29) * 0.05 - hurry * 0.02
        weight.rotation = swing + Math.sin(time / 60) * 0.02
        day.scale.set(turn)
        for (const part of beams) part.scale.set(0.34 * turn)
        day.rotation = time / 240
        grey.scale.set(1 - turn)
        grey.x = Math.sin(time / 50) * 5
        for (const { part, x, from } of drops) {
          const fallen = ((time * 1.4 + from) % 100) / 100
          part.visible = turn < 0.9
          part.alpha = (1 - turn) * 0.85 * Math.sin(fallen * Math.PI)
          part.position.set(x - fallen * 90, y - 10 * CELL + fallen * 18 * CELL)
        }
      },
      // Cold on his side, and warm on hers
      lights: () => [
        {
          x: homeX - 9 * CELL,
          y: y - 3 * CELL,
          reach: 760,
          color: [0.42, 0.6, 1],
          strength: 0.55 * (1 - piece.turn),
        },
        {
          x: homeX + 8 * CELL,
          y: y - 4 * CELL,
          reach: 1300,
          color: [1, 0.78, 0.4],
          strength: piece.turn,
        },
        {
          x: homeX,
          y: sky.y,
          reach: 900,
          color: [1, 0.8, 0.42],
          strength: piece.turn,
        },
      ],
    }
  },
})
