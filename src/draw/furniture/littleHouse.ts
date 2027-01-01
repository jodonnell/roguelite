import { Container, Graphics } from "pixi.js"
import {
  LAMP_STEPS,
  LITTLE_FLOORS,
  LITTLE_HOUSE,
} from "@/src/sim/furniture/littleHouse"
import { CELL } from "@/src/sim/grid"
import { bricks, fan, strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import { box, ellipse } from "../glass/shapes"
import { cutGlass } from "./cutGlass"
import { dimmed } from "./dimmed"
import type { FurnitureLook } from "./figure"
import { createHop, lightOf } from "./ready"

const PLASTER = ["#a07888", "#ac8492", "#967080"]
const TILE = ["#7a5474", "#865e7e", "#6e4a68"]
const WOOD = ["#8a6458", "#966e60", "#7c5a50"]
const LAMP = ["#ffd878", "#ffcc5c", "#ffe29a"]
const NIGHT = ["#3a2c48", "#42334f"]

const W = LITTLE_HOUSE.width
const H = LITTLE_HOUSE.height
/** How high its walls are, and each of its floors. */
const WALLS = 132
const FLOOR = WALLS / (LITTLE_FLOORS - 1)
const ASIDE = [-62, 0, 62]

const house = cutGlass((cut) => {
  cut(box(-W / 2 + 10, -WALLS, W - 20, WALLS), {
    colors: PLASTER,
    light: 0.62,
    cut: bricks(40, 18, 2),
    lead: 6,
  })
  cut([-W / 2 - 4, -WALLS, 0, -H, W / 2 + 4, -WALLS], {
    colors: TILE,
    light: 0.62,
    cut: bricks(30, 20, 3),
    lead: 6,
  })
  for (let i = 1; i < LITTLE_FLOORS; i += 1) {
    cut(box(-W / 2 + 6, -i * FLOOR - 4, W - 12, 8), {
      colors: WOOD,
      light: 0.6,
      cut: strips(0, 40),
      lead: 3,
    })
  }
  cut(box(W / 4 - 9, -H + 14, 20, 44), { colors: WOOD, light: 0.6, lead: 4 })
})

/** The windows of one floor, from the ground up. The last is round, and in the roof. */
const windowsOf = (floor: number, isLit: boolean) =>
  cutGlass((cut) => {
    const glass = {
      colors: isLit ? LAMP : NIGHT,
      light: isLit ? 1 : 0.42,
      lead: 4,
    }
    if (floor === LITTLE_FLOORS - 1) {
      const y = -WALLS - 30
      cut(ellipse(0, y, 15, 15, 20), { ...glass, cut: fan(0, y, 4) })
      return
    }
    const foot = -floor * FLOOR - 9
    for (const x of ASIDE) {
      const isDoor = floor === 0 && x === 0
      cut(box(x - 13, foot - 27, 26, isDoor ? 36 : 25), {
        ...glass,
        cut: (px, py) => (px > x ? 1 : 0) + (py > foot - 14 && !isDoor ? 2 : 0),
      })
    }
  })
const FLOORS = Array.from({ length: LITTLE_FLOORS }, (_, floor) => ({
  dark: windowsOf(floor, false),
  lit: windowsOf(floor, true),
}))

/** The house in the attic. Somebody is in it, always just where the hero is. */
export const littleHouse: FurnitureLook = dimmed({
  glasses: [house, ...FLOORS.flatMap(({ dark, lit }) => [dark, lit])],
  create(piece) {
    const { homeX: x, homeY: y } = piece
    const lamps = FLOORS.map(({ lit }) => createPart(lit).view)
    const somebody = new Graphics()
      .ellipse(0, -7, 5, 7)
      .circle(0, -16, 4.5)
      .fill(0x1c1228)
    const view = new Container({
      children: [
        createPart(house).view,
        ...FLOORS.map(({ dark }) => createPart(dark).view),
        ...lamps,
        somebody,
      ],
    })
    view.position.set(x, y)
    const hop = createHop()
    let shakes = 0
    return {
      view,
      told({ what }) {
        if (what === "shakes") shakes = 1
      },
      step() {
        shakes *= 0.95
        hop.step(piece.state)
      },
      draw({ hero, rooms, at, step }, alpha) {
        const steps = piece.steps + alpha
        const { grid } = rooms[at]
        const across = hero.x / (grid[0].length * CELL) - 0.5
        const up = 1 - hero.y / (grid.length * CELL)
        const floor = Math.min(
          LITTLE_FLOORS - 1,
          Math.floor(up * LITTLE_FLOORS),
        )
        somebody.position.set(
          floor === LITTLE_FLOORS - 1 ? 0 : across * (W - 50),
          floor === LITTLE_FLOORS - 1 ? -WALLS - 19 : -floor * FLOOR - 9,
        )
        for (const [i, lamp] of lamps.entries()) {
          const isLit =
            piece.state === "warns" ? steps > i * LAMP_STEPS : i === floor
          lamp.visible = isLit && piece.state !== "spent"
        }
        view.rotation = Math.sin((step + alpha) * 1.3) * shakes * 0.07
        view.scale.set(1 + hop.at() * 0.08)
      },
      lights: () => lightOf(piece, x, y - WALLS / 2, false),
    }
  },
})
