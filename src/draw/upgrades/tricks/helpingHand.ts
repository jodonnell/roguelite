import { Container } from "pixi.js"
import { mix } from "@/src/draw/between"
import type { Glass } from "@/src/draw/glass/paintPart"
import { createPart } from "@/src/draw/glass/part"
import { limb } from "@/src/draw/glass/shapes"
import {
  HAND_HIGH,
  handOf,
  handReady,
} from "@/src/sim/tricks/bought/helpingHand"
import type { TrickView } from "./look"
import { drawToken } from "./token"

const SKIN = ["#e88ad8", "#f4a6e6", "#d272c4"]
const CUFF = ["#ffd45a", "#ffe48c"]
const SLEEVE = ["#5a48b4", "#6a58c8", "#4a3a9c"]

/** A length of the sleeve. As many of them as it takes go on to the left. */
const LENGTH = 512
const sleeve: Glass = [
  {
    points: [-LENGTH, -164, 0, -164, 0, -48, -LENGTH, -48],
    colors: SLEEVE,
    light: 0.95,
    isSharp: true,
    outer: 6,
    cut: (x) => Math.floor((x + LENGTH * 2) / 128),
  },
]
const LENGTHS = 5

/** It comes from the left, with its palm to the front, and stands at 0, 0. */
const hand: Glass = [
  ...(
    [
      [-34, -128, -58, -238, 20],
      [2, -136, 0, -252, 21],
      [40, -132, 54, -240, 20],
      [74, -112, 100, -202, 17],
    ] as const
  ).map(([x, y, toX, toY, wide]) => ({
    points: limb(
      [x, y, (x + toX) / 2, (y + toY) / 2, toX, toY, toX * 1.03, toY - 8],
      [wide, wide + 1, wide - 2, 9],
    ),
    colors: SKIN,
    light: 1.1,
    outer: 5.5,
    cut: (_: number, py: number) => (py < (y + toY) / 2 ? 1 : 0),
  })),
  {
    points: [
      -128, -156, -60, -160, 40, -160, 92, -128, 100, -70, 78, -20, 30, 0, -50,
      -4, -108, -22, -136, -52,
    ],
    colors: SKIN,
    light: 1.12,
    outer: 6,
    inner: 3,
    cut: (x, y) => (y > -60 ? 2 : x < -20 ? 0 : 1),
  },
  {
    points: limb([-60, -40, 10, -58, 60, -84, 70, -90], [26, 24, 18, 8]),
    colors: ["#f8b8ec"],
    light: 1.2,
    outer: 5,
  },
  {
    points: [-216, -188, -150, -182, -130, -100, -148, -28, -212, -22],
    colors: CUFF,
    light: 1.15,
    outer: 6,
    cut: (_, y) => (y < -104 ? 0 : 1),
  },
]

export const createHelpingHand = (): TrickView => {
  const arm = Array.from({ length: LENGTHS }, (_, i) => {
    const { view } = createPart(sleeve)
    view.x = -196 - i * (LENGTH - 3)
    return view
  })
  const glass = new Container({ children: [...arm, createPart(hand).view] })
  const before = new Container({ children: [glass] })
  return {
    before,
    draw({ run, alpha, now, over, spots, x, y }, level) {
      const memory = handOf(run)
      before.visible = memory.hand !== null
      if (!memory.hand) {
        drawToken(over, "hand", handReady(run, level), { x, y, now, spots })
        return
      }
      const { way, wasX, y: foot } = memory.hand
      glass.position.set(mix(wasX, memory.hand.x, alpha), foot)
      glass.scale.set(way * (HAND_HIGH / 256), HAND_HIGH / 256)
      glass.rotation = way * (0.1 + Math.sin(now * 0.35) * 0.04)
    },
  }
}
