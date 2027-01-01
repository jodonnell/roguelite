import { Container, Graphics } from "pixi.js"
import { DECK } from "@/src/sim/furniture/airFerry"
import { CELL } from "@/src/sim/grid"
import { fan, strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import { box, ellipse } from "../glass/shapes"
import { slimEdge, ICE } from "../glass/edges"
import { cutGlass } from "./cutGlass"
import { dimmed } from "./dimmed"
import type { FurnitureLook } from "./figure"
import { lightOf } from "./ready"

const W = DECK.width / 2
const H = DECK.deep
const WOOD = ["#a8644c", "#b87454", "#985844"]
const TRIM = ["#4f9aa4", "#5caab0", "#44888f"]
const BRASS = ["#e8b85c", "#d8a448", "#f4cc78"]
/** The rail that it hangs on is right under the ceiling. */
const RAIL = 1.5 * CELL
/** Where its ropes are tied, and where its bell hangs. */
const ROPES = W - 34
const BELL = { x: W - 34, y: -96 }

/** 0, 0 is the middle of its deck. */
const hull = cutGlass((cut) => {
  cut([-W + 6, 14, W - 6, 14, W - 52, H, -W + 52, H], {
    colors: WOOD,
    light: 0.72,
    cut: (x, y) =>
      Math.floor((y - 14) / 26) * 20 +
      Math.floor((x + W + (Math.floor((y - 14) / 26) % 2) * 60) / 118),
    lead: 6,
  })
  for (const x of [-130, -44, 44, 130]) {
    cut(ellipse(x, 46, 20, 20, 20), { colors: BRASS, light: 0.8, lead: 4 })
    cut(ellipse(x, 46, 13, 13, 18), {
      colors: ["#8fd4e0", "#70bccc"],
      light: 0.9,
      cut: fan(x, 46, 4),
      lead: 3,
    })
  }
  cut(box(-W, 2, W * 2, 22), {
    colors: TRIM,
    light: 0.8,
    cut: strips(0, 88),
    lead: 5,
  })
  cut(slimEdge(-W, W, 1), {
    colors: ICE,
    light: 1,
    cut: strips(0, 90),
    lead: 4,
  })
})
const bell = cutGlass((cut) => {
  cut([-7, 0, 7, 0, 13, 20, 20, 32, -20, 32, -13, 20], {
    colors: BRASS,
    light: 0.95,
    cut: strips(0, 14),
    lead: 4,
  })
  cut(ellipse(0, 36, 6, 6, 12), { colors: BRASS, light: 0.7, lead: 3 })
})
const wheel = cutGlass((cut) => {
  cut(ellipse(0, 0, 20, 20, 20), {
    colors: BRASS,
    light: 0.7,
    cut: fan(0, 0, 6),
    lead: 5,
  })
})

export const airFerry: FurnitureLook = dimmed({
  glasses: [hull, bell, wheel],
  create(piece) {
    const { homeX, homeY } = piece
    const boat = createPart(hull).view
    const ring = createPart(bell).view
    const wheels = [createPart(wheel).view, createPart(wheel).view]
    const ropes = new Graphics()
    return {
      view: new Container({ children: [ropes, boat, ring, ...wheels] }),
      trembling: [boat],
      draw({ step }, alpha) {
        const x = piece.wasX + (piece.x - piece.wasX) * alpha
        const steps = piece.steps + alpha
        boat.position.set(x, homeY)
        ring.position.set(x + BELL.x, homeY + BELL.y)
        const isRinging = piece.state === "rings"
        const isOff = piece.state === "goes" || piece.state === "returns"
        ring.rotation = isRinging
          ? Math.sin(steps * 0.7) * 0.55
          : Math.sin(step / 40) * (isOff ? 0.12 : 0.03)
        ropes.clear()
        wheels.forEach((one, i) => {
          const aside = i ? ROPES : -ROPES
          one.position.set(x + aside, RAIL + 20)
          one.rotation = (x - homeX) / 20
          for (const [color, width] of [
            ["#1a1236", 9],
            ["#c8a468", 4],
          ] as const) {
            ropes
              .moveTo(x + aside, RAIL + 20)
              .lineTo(x + aside, homeY + 8)
              .stroke({ color, width })
          }
        })
      },
      lights: () =>
        lightOf(piece, piece.x + BELL.x, homeY + BELL.y, piece.state === ""),
    }
  },
})
