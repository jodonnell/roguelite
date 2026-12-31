import { Container, Graphics } from "pixi.js"
import {
  hourOf,
  HOURS,
  middleOf,
  towerClock as rules,
  WEIGHT_HALF,
} from "@/src/sim/furniture/towerClock"
import { CELL } from "@/src/sim/grid"
import { fan, strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import { arch, box, ellipse, limb } from "../glass/shapes"
import { cutGlass } from "./cutGlass"
import type { FurnitureLook } from "./figure"
import { goldEdge } from "./gold"

const BRASS = ["#d99c48", "#c08838", "#e8b05a"]
const WOOD = ["#7a4a5a", "#6c4052", "#8a5664"]
const BLUE = ["#3a5a9c", "#4a6cb0"]
const DARK = ["#241a48"]
/** From its foot up to the middle of the great dial at the top of the tower. */
const DIAL_HIGH = 43.5 * CELL
/** The pulleys of the weights. */
const PULLEYS_HIGH = 17 * CELL
const REACH = 6.4 * CELL

/** The case that is wound up on the floor. It has a small dial of its own. */
const works = cutGlass((cut) => {
  cut(arch(0, 0, 150, 160), {
    colors: WOOD,
    light: 0.68,
    cut: strips(Math.PI / 2, 40),
    lead: 7,
  })
  cut(ellipse(0, -90, 62, 62, 36), {
    colors: BRASS,
    light: 0.8,
    cut: fan(0, -90, 12),
  })
  cut(ellipse(0, -90, 50, 50, 36), {
    colors: ["#f6ecc4", "#efe0ac"],
    light: 0.95,
    cut: fan(0, -90, 12, [30]),
    inner: 1.8,
  })
})
/** They point up from 0, 0. */
const hand = cutGlass((cut) => {
  cut([-5, 8, -4, -30, 0, -44, 4, -30, 5, 8], {
    colors: BLUE,
    light: 0.8,
    lead: 4,
  })
})
const greatHand = cutGlass((cut) => {
  cut(limb([0, 70, 0, -120, 0, -REACH + 60], [15, 13, 9]), {
    colors: BLUE,
    light: 0.72,
    cut: strips(Math.PI / 2, 66),
    lead: 7,
  })
  cut([-34, -REACH + 80, 0, -REACH, 34, -REACH + 80, 0, -REACH + 58], {
    colors: BLUE,
    light: 0.8,
    lead: 6,
  })
  cut(ellipse(0, 0, 34, 34, 24), {
    colors: BRASS,
    light: 0.8,
    cut: fan(0, 0, 6),
  })
})
/** A weight like a pine cone, whose top can be stood on. */
const weight = cutGlass((cut) => {
  cut(
    [
      -WEIGHT_HALF + 8,
      14,
      WEIGHT_HALF - 8,
      14,
      WEIGHT_HALF - 14,
      70,
      34,
      132,
      0,
      158,
      -34,
      132,
      -WEIGHT_HALF + 14,
      70,
    ],
    {
      colors: BRASS,
      light: 0.66,
      isSoft: true,
      lead: 7,
      cut: (x, y) => {
        const row = Math.floor(y / 27)
        return row * 40 + Math.floor((x + (row % 2) * 22 + 440) / 44)
      },
    },
  )
  // It sleeps until twelve.
  for (const x of [-26, 26]) {
    cut(limb([x - 13, 62, x, 69, x + 13, 62], [2, 4, 2]), {
      colors: DARK,
      light: 0.3,
      lead: 2,
    })
  }
})
const edge = goldEdge(-WEIGHT_HALF, WEIGHT_HALF)
const pulley = cutGlass((cut) => {
  cut(box(-14, -70, 28, 70), { colors: WOOD, light: 0.6 })
  cut(ellipse(0, 0, 40, 40, 26), {
    colors: BRASS,
    light: 0.62,
    cut: fan(0, 0, 8),
  })
  cut(ellipse(0, 0, 13, 13, 14), { colors: DARK, light: 0.4 })
})

export const towerClock: FurnitureLook = {
  glasses: [works, hand, greatHand, weight, edge, pulley],
  create(piece, run) {
    const ropes = new Graphics()
    const small = createPart(hand).view
    const great = createPart(greatHand).view
    const box = createPart(works).view
    const weights = [0, 1].map(
      () =>
        new Container({
          children: [createPart(weight).view, createPart(edge).view],
        }),
    )
    const pulleys = [0, 1].map(() => createPart(pulley).view)
    box.position.set(middleOf(piece), piece.y)
    small.position.set(middleOf(piece), piece.y - 90)
    great.position.set(middleOf(piece), piece.y - DIAL_HIGH)
    let turn = 0
    let speed = 0
    let shaken = 0
    const top = piece.y - PULLEYS_HIGH
    return {
      view: new Container({
        children: [ropes, ...pulleys, ...weights, box, small, great],
      }),
      trembling: [box, small],
      told({ what }) {
        if (what === "strikes") shaken = 1
      },
      step() {
        // The hand jumps on, and trembles there, as those of large clocks do.
        const hours = piece.state === "strikes" ? HOURS : hourOf(piece)
        const goal = (hours / HOURS) * Math.PI * 2
        if (goal < turn - 0.1 && hours === 0) turn -= Math.PI * 2
        speed = (speed + (goal - turn) * 0.12) * 0.72
        turn += speed
        shaken *= 0.975
      },
      draw() {
        small.rotation = turn
        great.rotation = turn
        box.rotation = Math.sin(piece.steps * 0.9) * shaken * 0.03
        ropes.clear()
        const ledges = rules.ledges?.(piece, run) ?? []
        ledges.forEach(({ left, right, y }, i) => {
          const x = (left + right) / 2
          weights[i].position.set(x, y)
          pulleys[i].position.set(x, top)
          pulleys[i].rotation = (y - piece.y) / 40
          for (const [color, width] of [
            ["#1a1236", 11],
            ["#c99a60", 5],
          ] as const) {
            for (const aside of [-60, 60]) {
              ropes
                .moveTo(x + aside, y + 16)
                .lineTo(x, y - 110)
                .stroke({ color, width })
            }
            ropes
              .moveTo(x, y - 106)
              .lineTo(x, top)
              .stroke({ color, width })
          }
        })
      },
    }
  },
}
