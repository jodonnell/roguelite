import { fan, shards } from "../cuts"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { gable, litWindow, roof } from "./openSky"
import { at, beam, cells, level, slab, upright } from "./tools"

const OAK = ["#6a5648", "#74604e", "#5e4e46", "#7e6852"]
const HEMP = ["#8a744e", "#7c6846"]
const SLATE = ["#4c5a6e", "#566478", "#435064"]
const DUSK = { x: 16, y: 3 }

/** The bells that hung here before those two lie at the bottom, long cracked. */
const oldBell = (
  cut: Cutter,
  x: number,
  y: number,
  big: number,
  lean: number,
) => {
  const turn = (u: number, v: number) => [
    x + (u * Math.cos(lean) - v * Math.sin(lean)) * big,
    y + (u * Math.sin(lean) + v * Math.cos(lean)) * big,
  ]
  const outline = [
    [-1.5, 0],
    [-1.2, -0.5],
    [-0.95, -1.6],
    [-0.5, -2.3],
    [0.5, -2.3],
    [0.95, -1.6],
    [1.2, -0.5],
    [1.5, 0],
  ].flatMap(([u, v]) => turn(u, v))
  cut(cells(...outline), {
    colors: ["#5a7a74", "#64847a", "#50706e", "#6e8c7c"],
    light: 0.42,
    unlit: 0.64,
    cut: fan(...(turn(0, -4).map(at) as [number, number]), 60, [
      at(big * 2.4),
      at(big * 3.5),
    ]),
    lead: 6,
  })
  const crack = [
    [0.3, 0],
    [0.05, -0.5],
    [0.35, -0.9],
    [0.1, -1.4],
  ].flatMap(([u, v]) => turn(u, v))
  beam(cut, crack, [5, 4, 3, 2], { colors: ["#1c2436"], light: 0.2, lead: 2 })
}

export const bellRopes: Character = {
  isOpenAir: true,
  shine: { x: at(DUSK.x), y: at(DUSK.y) },
  sun: { x: at(27), y: -460 },
  back(cut) {
    roof(cut, [1, 31, 28.6, 35], 0.3)
    gable(cut, [25.4, 3.4, 18.4, 35])
    litWindow(cut, [25.4, 25.6, 2.2, 3])
    // Four posts under a hat, and nothing between them that would keep the sound in
    for (const way of [-1, 1]) {
      beam(cut, [16 + way * 8, 4.6, 16 + way * 9.4, 34], [15, 20], {
        colors: OAK,
        light: 0.42,
        cut: level(190),
        lead: 6,
      })
      beam(cut, [16 + way * 8.2, 9, 16 + way * 4.6, 4.8], 10, {
        colors: OAK,
        light: 0.42,
      })
    }
    oldBell(cut, 24.6, 34.3, 1.7, 0.32)
    oldBell(cut, 21.4, 34.2, 1.05, -0.2)
    oldBell(cut, 28.6, 34.4, 0.9, -0.5)
    // A floor for whoever greases the clappers, on ropes from the great beam
    for (const x of [8.6, 18.6]) {
      beam(cut, [x, 5, x, 22.3], 4, { colors: HEMP, light: 0.42, lead: 3 })
    }
    slab(cut, [5, 22.2, 22, 22.56], {
      colors: OAK,
      light: 0.52,
      cut: upright(82),
    })
    // The great beam that all of it hangs from, and the irons of the block
    slab(cut, [7.6, 4.2, 24.4, 5], {
      colors: OAK,
      light: 0.5,
      cut: upright(190),
      lead: 6,
    })
    for (const x of [14.3, 17.7]) {
      beam(cut, [x, 5, x, 16.4], 5, { colors: SLATE, light: 0.5, lead: 4 })
    }
    slab(cut, [13.8, 16.2, 18.2, 16.9], {
      colors: OAK,
      light: 0.52,
      cut: upright(66),
    })
    // Water stands in the lowest corner.
    cut(ellipse(at(21.5), at(33.96), at(5), 13), {
      colors: ["#7ea6b8", "#8cb2c0"],
      light: 0.5,
      cut: shards(60, 4),
      lead: 3.6,
    })
    // A jackdaw's nest hangs here, by two cords.
    for (const side of [-0.7, 0.7]) {
      beam(cut, [15.5 + side * 0.4, 7.3, 15.5 + side, 9.5], 4, {
        colors: ["#8a7a6c", "#9a8a78"],
        light: 0.5,
      })
    }
  },
}
