import { Container } from "pixi.js"
import { CHANDELIER_WIDTH, hookOf } from "@/src/sim/furniture/chandelier"
import { mix, placeOf } from "../between"
import { createPart } from "../glass/part"
import type { Glass } from "../glass/paintPart"
import type { FurnitureLook } from "./figure"
import { box, oval } from "../things/shapes"

const HALF = CHANDELIER_WIDTH / 2
const CANDLES = [-0.78, -0.4, 0.4, 0.78]
const FLAME: readonly [number, number, number] = [1, 0.7, 0.32]

/** The ring, with cups under it. The hero stands at 0. */
const ring: Glass = [
  {
    points: [-HALF, 14, HALF, 14, HALF * 0.7, 34, 0, 46, -HALF * 0.7, 34],
    colors: ["#b84a9a", "#9a3f94", "#c85aa0"],
    isSharp: true,
    light: 0.72,
    outer: 5,
    cut: (x) => Math.floor((x + HALF) / 34),
  },
  {
    points: box(-HALF - 4, 1, HALF * 2 + 8, 15),
    colors: ["#ffd564", "#ffc23e", "#ffe08a"],
    isSharp: true,
    light: 1.02,
    outer: 5,
    cut: (x) => Math.floor((x + HALF) / 44),
  },
  {
    points: oval(0, 48, 11, 13),
    colors: ["#ffcf4a"],
    light: 1,
    outer: 4,
  },
]
const rope: Glass = [
  {
    points: box(-4, -15, 8, 30),
    colors: ["#c9963a", "#b8822c"],
    isSharp: true,
    light: 0.7,
    outer: 3,
    cut: (_, y) => Math.floor((y + 15) / 10),
  },
]
const STEP = 28
const candle: Glass = [
  {
    points: box(-6, -22, 12, 22),
    colors: ["#fff0cf"],
    isSharp: true,
    light: 0.95,
    outer: 3.4,
  },
  {
    points: [0, -50, 7, -34, 5, -24, -5, -24, -7, -34],
    colors: ["#ffc04a"],
    light: 1.35,
    outer: 3,
  },
]

/** Three slings go up from the ring to where the rope is tied. */
const SLING = 74

export const chandelier: FurnitureLook = {
  glasses: [ring, rope, candle],
  create(piece, run) {
    const hook = hookOf(piece, run.rooms[run.at].grid)
    const view = new Container()
    const links = new Container()
    const body = new Container()
    view.addChild(links, body)
    const link = (from: number, to: number, length: number) => {
      const made = createPart(rope).view
      const y = -SLING
      made.position.set((from + to) / 2, y / 2)
      made.scale.set(0.8, length / 30)
      made.rotation = Math.atan2(to - from, -y)
      return made
    }
    for (const side of [-1, 1]) {
      const long = Math.hypot(HALF * 0.9, SLING)
      body.addChild(link(side * HALF * 0.9, 0, long))
    }
    const candles = CANDLES.map((at) => {
      const made = createPart(candle).view
      made.position.set(at * HALF, 0)
      return made
    })
    body.addChild(...candles, createPart(ring).view)
    const long = piece.homeY - hook.y - SLING
    for (let y = STEP / 2; y < long; y += STEP) {
      const made = createPart(rope).view
      made.position.set(0, y)
      links.addChild(made)
    }
    links.position.copyFrom(hook)
    return {
      view,
      draw(_, alpha) {
        const { x, y } = placeOf(piece, alpha)
        const turn = mix(piece.wasTurn, piece.turn, alpha)
        const isCreaking = piece.state === "creaks"
        const tremble = isCreaking ? Math.sin(piece.steps * 2.1) * 0.035 : 0
        body.position.set(x, y)
        body.rotation = turn * 0.35 + tremble
        links.rotation = turn
        links.visible = piece.state === "" || isCreaking
        candles.forEach((one, i) => {
          one.scale.y = 1 + 0.06 * Math.sin(run.step * 0.31 + i * 2)
        })
      },
      lights: () => [
        {
          x: piece.x,
          y: piece.y - 40,
          reach: 420,
          color: FLAME,
          strength: 1.1 + 0.08 * Math.sin(run.step * 0.23),
        },
      ],
    }
  },
}
