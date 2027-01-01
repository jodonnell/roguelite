import { bricks, strips } from "../cuts"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { chimney, cutSky, roof } from "./openSky"
import { at, beam, cells, range, slab, UNDER_LIP, upright } from "./tools"

const COPPER = ["#4c988e", "#5aa89c", "#3f867e"]
const BRICK = ["#5a5468", "#645c70", "#504a60"]
const WOOD = ["#7c6a5a", "#887464", "#6e5e50"]

/** One that stands on this roof, and is a shelter: its left side, and its top. */
const shelter = (cut: Cutter, x: number, top: number) => {
  slab(cut, [x, top + UNDER_LIP, x + 2, 15], {
    colors: BRICK,
    light: 0.5,
    cut: bricks(44, 26, 3),
    lead: 6,
  })
  slab(cut, [x, top + UNDER_LIP, x + 2, top + 0.62], {
    colors: COPPER,
    light: 0.56,
    cut: upright(40),
  })
}

const prop = (cut: Cutter, x: number, from: number, to: number) =>
  beam(cut, [x, from + 0.2, x, to], 7, { colors: WOOD, light: 0.44 })

export const snoringRoof: Character = {
  hues: {
    wall: ["#234c5e", "#2a5668", "#1e4252"],
    column: ["#4c8490", "#588e96"],
    niche: ["#34687a", "#3c7282"],
    deep: ["#16323e", "#1b3a46"],
  },
  stone: ["#2a5058", "#325a60", "#24464e", "#3a6468"],
  window: null,
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  hasRoses: false,
  shine: { x: at(45), y: at(4) },
  back(cut) {
    cutSky(cut, 64, 18)
    roof(cut, [15, 31, 12.4, 17], 0.28)
    roof(cut, [40, 62, 11.8, 17], 0.28)
    chimney(cut, 33.6, 11.4, 15)
    chimney(cut, 60, 9.6, 13)
    // What he lies on: his own bolster, over the next ridge. It sags under him.
    cut(
      cells(1, 10, 3, 10.7, 5.2, 11, 7.4, 10.7, 9.4, 10, 8.8, 11.6, 1.6, 11.6),
      {
        colors: ["#6a6a9a", "#7474a4"],
        light: 0.46,
        cut: strips(0.4, 74),
      },
    )
    for (const x of [1.6, 8.6]) prop(cut, x, 11.4, 15)
    for (const [x, y] of [
      [11.6, 8],
      [16.4, 8],
      [44, 9],
      [49.4, 9],
    ]) {
      prop(cut, x, y, 15)
    }
    beam(cut, [11.6, 8.4, 16.4, 12.4], 5, { colors: WOOD, light: 0.42 })
    beam(cut, [44, 9.4, 49.4, 13.4], 5, { colors: WOOD, light: 0.42 })
    prop(cut, 20, 10, 15)
    for (const x of range(22, 60, 9.4)) {
      beam(cut, [x, 14.9, x + 4.8, 14.2, x + 9.4, 14.9], 3, {
        colors: COPPER,
        light: 0.36,
        lead: 3,
      })
    }
  },
  front(cut) {
    for (const [x, top] of [
      [17, 12],
      [23, 13],
      [39, 12],
      [50, 12],
      [57, 12],
    ]) {
      shelter(cut, x, top)
    }
  },
}
