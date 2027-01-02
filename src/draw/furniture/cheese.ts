import { Container, Graphics } from "pixi.js"
import { CHEESE_RADIUS, LEANING_STEPS, wayOf } from "@/src/sim/furniture/cheese"
import { CELL } from "@/src/sim/grid"
import { mix, placeOf } from "../between"
import { fan } from "../glass/cuts"
import { createPart } from "../glass/part"
import type { Glass } from "../glass/paintPart"
import { oval } from "../things/shapes"
import { drawDust } from "../danger/tells"
import type { FurnitureLook } from "./figure"

const R = CHEESE_RADIUS
/** Where the holes are, and how big. One is a bite that somebody took. */
const HOLES = [
  [-46, -40, 17],
  [30, -56, 12],
  [52, 8, 19],
  [-18, 50, 14],
  [-66, 22, 10],
  [16, 34, 9],
  [6, -16, 22],
] as const

/** Turns about its middle. The rind is of green wax. */
const wheel: Glass = [
  {
    points: oval(0, 0, R),
    colors: ["#3f8a6a", "#4a9674", "#357c60"],
    light: 0.62,
    outer: 7,
    cut: fan(0, 0, 18),
  },
  {
    points: oval(0, 0, R - 17),
    colors: ["#e8c468", "#f0d07c", "#deb658", "#f4da90"],
    light: 0.74,
    outer: 5,
    cut: fan(0, 0, 7, [34]),
  },
  ...HOLES.map(([x, y, r]) => ({
    points: oval(x, y, r, r * 0.86),
    colors: ["#a87c3c"],
    light: 0.6,
    outer: 4,
  })),
]
/** Its point goes under the wheel, and the wheel is to the right of it. */
const wedge: Glass = [
  {
    points: [
      CELL / 2,
      0,
      CELL / 2,
      -7,
      -CELL / 2 + 6,
      -CELL + 14,
      -CELL / 2,
      0,
    ],
    colors: ["#9a6a48", "#8a5c40"],
    isSharp: true,
    light: 0.72,
    outer: 5,
    cut: (_, y) => Math.floor(y / 17),
  },
]
const WEDGE_FLIES = 40

export const cheese: FurnitureLook = {
  glasses: [wheel, wedge],
  create(piece, run) {
    const way = wayOf(piece, run.rooms[run.at].grid)
    const body = createPart(wheel).view
    const block = createPart(wedge).view
    const wedgeX = piece.homeX + way * 0.95 * R
    const dust = new Graphics()
    const view = new Container({ children: [dust, body, block] })
    let lift = 0
    return {
      view,
      step() {
        // On a slope a wheel touches the ground beside its middle, not under it.
        const isOnSlope = piece.state === "rolls" && piece.wasY !== piece.y
        lift += ((isOnSlope ? R * 0.118 : 0) - lift) * 0.2
      },
      draw(now, alpha) {
        const { x, y } = placeOf(piece, alpha)
        const steps = piece.steps + (now.freeze > 0 ? 0 : alpha)
        const isLeaning = piece.state === "leans"
        const part = isLeaning ? Math.min(1, steps / LEANING_STEPS) : 0
        const tremble = isLeaning ? Math.sin(steps * 1.1) * 0.05 * part : 0
        const turn = mix(piece.wasTurn, piece.turn, alpha)
        body.position.set(x + way * part * 9, y - R - lift)
        body.rotation = turn + way * part * 0.16 + tremble
        dust.clear()
        // Dust flies out from under it, the way that it will roll.
        if (isLeaning)
          drawDust(
            dust,
            { x: x + way * R * 0.4, y, long: 260 },
            way,
            part,
            steps,
          )
        // The wedge is knocked out over the edge of the hill.
        const flies = piece.state === "" ? 0 : isLeaning ? steps : WEDGE_FLIES
        block.visible = flies < WEDGE_FLIES
        block.scale.x = -way
        block.position.set(
          wedgeX + way * flies * 7,
          piece.homeY - flies * 9 + flies * flies * 0.4,
        )
        block.rotation = way * flies * 0.16
        block.alpha = Math.min(1, (WEDGE_FLIES - flies) / 12)
      },
      lights: () =>
        piece.state === "leans"
          ? [
              {
                x: piece.x,
                y: piece.y - R,
                reach: 420,
                color: [1, 0.72, 0.4],
                strength: 0.7,
              },
            ]
          : [],
    }
  },
}
