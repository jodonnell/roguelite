import { fan, shards, strips } from "../cuts"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, cells, glow, level, range, slab, upright } from "./tools"

const MOON = { x: 14, y: 21.5 }
const WOOD = ["#6a4c50", "#76565a", "#5e4448"]
const GILT = ["#b08a48", "#bc9654", "#a47e40"]
const VELVET = ["#573a78", "#624484", "#4c326c"]
const byMoon = glow(MOON.x, MOON.y, 13, 0.24, 0.6)

/** One half of a curtain, that is tied back at the height of a chair. */
const curtain = (cut: Cutter, x: number, way: 1 | -1, top: number) => {
  range(0, 3).forEach((fold) => {
    const [near, far] = [fold * 0.8, fold * 0.8 + 0.85]
    cut(
      cells(
        x + way * near,
        top,
        x + way * far,
        top,
        x + way * far * 0.9,
        26,
        x + way * (0.5 + far * 0.32),
        29.4,
        x + way * (0.4 + far * 0.62),
        33,
        x + way * (0.4 + near * 0.62),
        33,
        x + way * (0.5 + near * 0.32),
        29.4,
        x + way * near * 0.9,
        26,
      ),
      {
        colors: [VELVET[fold % 3]],
        light: 0.5,
        unlit: 0.6,
        isSoft: true,
        cut: level(170),
        lead: 4.4,
        inner: 2,
      },
    )
  })
  slab(
    cut,
    [x + Math.min(0, way * 2.2), 29, x + Math.max(0, way * 2.2), 29.7],
    {
      colors: GILT,
      light: 0.6,
      cut: upright(26),
    },
  )
}

/** What is still on the stage: a sea of boards, and a moon that somebody forgot. */
const scenery = (cut: Cutter) => {
  slab(cut, [4, 16, 31, 33], {
    colors: ["#2e4470", "#345080", "#283c66", "#3c5a88"],
    light: byMoon,
    unlit: 0.62,
    cut: shards(150, 8),
    inner: 2.4,
  })
  const { x, y } = MOON
  cut(ellipse(at(x), at(y), at(3.6), at(3.6), 40), {
    colors: ["#f2dca0", "#f8e8bc", "#e8cc8a"],
    light: 0.9,
    unlit: 0.36,
    shines: true,
    cut: fan(at(x + 1), at(y - 1), 12, [at(1.6)]),
    lead: 6,
  })
  // It is held up by a pole, which was never meant to be seen.
  beam(cut, [x, y + 3.5, x, 33], 5, { colors: WOOD, light: 0.4 })
  range(0, 3).forEach((row) => {
    const top = 26.6 + row * 1.6
    range(4, 30, 3).forEach((from) => {
      const left = from + (row % 2) * 1.5 - 0.4
      cut(
        cells(
          left,
          33,
          left,
          top + 0.8,
          left + 0.9,
          top,
          left + 1.9,
          top - 0.1,
          left + 1.5,
          top + 0.5,
          left + 2.4,
          top + 0.9,
          left + 3,
          top + 0.8,
          left + 3,
          33,
        ),
        {
          colors: [["#2f6a86", "#347894", "#3c86a0", "#4694aa"][row]],
          light: 0.46 + row * 0.03,
          unlit: 0.6,
          isSoft: true,
          lead: 4.4,
        },
      )
    })
  })
}

/** A box for somebody better than us. Nobody is in it now. */
const loge = (cut: Cutter, x: number, y: number) => {
  cut(ellipse(at(x), at(y - 1.3), at(1.5), at(1.9)), {
    colors: ["#2a1c3c", "#30213f"],
    light: 0.34,
    lead: 6,
  })
  for (const side of [-1, 1]) {
    cut(
      cells(
        x + side * 1.5,
        y - 3.1,
        x + side * 0.1,
        y - 3.1,
        x + side * 0.9,
        y - 1.6,
        x + side * 1.5,
        y - 0.2,
      ),
      { colors: VELVET, light: 0.5, unlit: 0.62, isSoft: true, lead: 4.4 },
    )
  }
  cut(
    cells(
      x - 2,
      y - 0.5,
      x + 2,
      y - 0.5,
      x + 1.5,
      y + 1,
      x,
      y + 1.4,
      x - 1.5,
      y + 1,
    ),
    { colors: GILT, light: 0.5, unlit: 0.62, cut: upright(40), lead: 5 },
  )
}

/** Kindly Move Along: a theater, seen from behind and from the street door. */
export const moveAlong: Character = {
  hues: {
    wall: ["#47345a", "#513c64", "#3e2d50", "#5a4470"],
    column: ["#6c5478", "#765e82"],
    niche: ["#4c3a62", "#56426c"],
    deep: ["#271c38", "#2d2140"],
  },
  stone: ["#453848", "#4d3f50", "#3d3140", "#574858"],
  window: null,
  shine: { x: at(MOON.x), y: at(MOON.y) },
  sun: { x: at(MOON.x + 3), y: at(4) },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  back(cut) {
    slab(cut, [0, 1, 32, 16], {
      colors: ["#4a365e", "#543e68", "#402e54", "#5c4672"],
      light: glow(26, 6, 11, 0.26, 0.5),
      unlit: 0.62,
      cut: strips(0, 92),
      inner: 2.4,
    })
    slab(cut, [31, 19, 64, 33], {
      colors: ["#4a365e", "#543e68", "#402e54", "#5c4672"],
      light: glow(47, 24, 12, 0.28, 0.54),
      unlit: 0.62,
      cut: strips(0, 92),
      inner: 2.4,
    })
    scenery(cut)
    curtain(cut, 4, 1, 16)
    curtain(cut, 31, -1, 18)
    for (const x of [5, 16.5, 27]) loge(cut, x, 6)
    // Its name in lamps, but for the one letter that nobody replaced
    cut(ellipse(at(48), at(23.4), at(8.6), at(3.1), 40), {
      colors: GILT,
      light: 0.5,
      unlit: 0.62,
      cut: fan(at(48), at(23.4), 34),
      lead: 6,
    })
    cut(ellipse(at(48), at(23.4), at(7.6), at(2.3), 40), {
      colors: ["#34506e", "#3c5a7a"],
      light: 0.48,
      cut: upright(120),
      lead: 5,
    })
    range(0, 21).forEach((i) => {
      const turn = (i / 22) * Math.PI * 2
      const isOut = i === 16
      cut(
        ellipse(
          at(48 + Math.cos(turn) * 8.1),
          at(23.4 + Math.sin(turn) * 2.7),
          11,
        ),
        {
          colors: [isOut ? "#4a4058" : "#ffd888"],
          light: isOut ? 0.4 : 0.9,
          unlit: 0.4,
          shines: !isOut,
          lead: 3.6,
        },
      )
    })
    // Seats that have folded themselves up
    range(38, 60, 2.2).forEach((x) => {
      cut(
        cells(
          x,
          33,
          x,
          31.2,
          x + 0.3,
          30.7,
          x + 1.5,
          30.7,
          x + 1.8,
          31.2,
          x + 1.8,
          33,
        ),
        { colors: VELVET, light: 0.46, unlit: 0.6, cut: level(44), lead: 4.6 },
      )
    })
    // What the galleries hang on
    for (const [left, right, row] of [
      [24, 29, 14],
      [20, 24, 17],
      [26, 31, 20],
      [20, 24, 23],
      [25, 30, 26],
      [12, 17, 23],
      [17, 22, 27],
      [14, 18, 30],
      [23, 27, 30],
      [41, 46, 27],
      [49, 54, 27],
      [45, 49, 24],
    ]) {
      for (const x of [left + 0.4, right - 0.4]) {
        beam(cut, [x, row - 3, x, row + 0.2], 3, {
          colors: GILT,
          light: 0.42,
          lead: 3.4,
        })
      }
      cut(
        cells(left, row + 0.6, right, row + 0.6, (left + right) / 2, row + 1.5),
        { colors: VELVET, light: 0.48, unlit: 0.62, isSoft: true, lead: 4.4 },
      )
    }
  },
}
