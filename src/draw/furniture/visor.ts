import { Container } from "pixi.js"
import { VISOR_HEIGHT, VISOR_WIDTH } from "@/src/sim/furniture/visor"
import { createPart } from "../glass/part"
import type { Glass } from "../glass/paintPart"
import { oval } from "../things/shapes"
import { withEyes } from "./dimmed"
import type { FurnitureLook } from "./figure"

const W = VISOR_WIDTH / 2
const H = VISOR_HEIGHT
const STEEL = ["#8fa4c0", "#7f95b4", "#9fb2cc", "#7088aa"]

/** Bars before a dark face. Its foot is at 0. */
const glass: Glass = [
  {
    points: [
      -W,
      -H,
      W,
      -H,
      W + 6,
      -H * 0.5,
      W - 30,
      0,
      -W + 30,
      0,
      -W - 6,
      -H / 2,
    ],
    colors: STEEL,
    isSharp: true,
    light: 0.54,
    outer: 7,
    cut: (x, y) => Math.floor((x + W) / 58) + (y > -H * 0.42 ? 20 : 0),
  },
  // He looks out through these, if anybody does.
  ...[-1, 1].map((side) => ({
    points: [
      side * 26,
      -H * 0.66,
      side * (W - 34),
      -H * 0.76,
      side * (W - 40),
      -H * 0.6,
      side * 34,
      -H * 0.52,
    ],
    colors: ["#1a1438"],
    isSharp: true,
    light: 0.3,
    outer: 6,
  })),
  ...Array.from({ length: 5 }, (_, i) => ({
    points: [
      (i - 2) * 52 - 9,
      -H * 0.34,
      (i - 2) * 52 + 9,
      -H * 0.34,
      (i - 2) * 46 + 7,
      -H * 0.1,
      (i - 2) * 46 - 7,
      -H * 0.1,
    ],
    colors: ["#1a1438"],
    isSharp: true,
    light: 0.3,
    outer: 4,
  })),
  ...[-1, 1].map((side) => ({
    points: oval(side * (W - 4), -H * 0.72, 24),
    colors: ["#ffcf4a", "#e0a838"],
    light: 0.75,
    outer: 5,
    cut: (_: number, y: number) => (y < -H * 0.72 ? 0 : 1),
  })),
]
const OPENS = 0.13

export const visor: FurnitureLook = withEyes({
  glasses: [glass],
  create(piece) {
    const plate = createPart(glass).view
    const view = new Container()
    const front = new Container({ children: [plate] })
    // It turns about its rivets, and is seen shorter as it comes up.
    plate.pivot.set(0, -H * 0.72)
    plate.position.set(piece.x, piece.y - H * 0.72)
    let open = 0
    let speed = 0
    let nearness = 0
    return {
      view,
      front,
      step({ hero, rooms, at }) {
        const to = piece.state === "open" ? 1 : 0
        speed = (speed + (to - open) * OPENS) * 0.7
        open += speed
        // Who is inside is seen, also when it is shut, and a foe no less than a hero.
        const isInside = [hero, ...rooms[at].foes].some(
          ({ x, y, width, height }) =>
            Math.abs(x - piece.x) < W + width / 2 - 20 &&
            y > piece.y - H &&
            y - height < piece.y,
        )
        nearness += (Number(isInside) - nearness) * 0.12
      },
      draw() {
        plate.scale.y = 1 - open * 0.72
        plate.y = piece.y - H * 0.72 - open * H * 0.52
        plate.alpha = 1 - nearness * (1 - open) * 0.78
      },
      lights: () => [
        {
          x: piece.x,
          y: piece.y - H * 0.4,
          reach: 420,
          color: [1, 0.76, 0.36],
          strength: 0.25 + Math.max(0, open) * 0.7,
        },
      ],
    }
  },
})
