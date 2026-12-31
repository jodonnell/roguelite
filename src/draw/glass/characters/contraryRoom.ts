import { fan, shards } from "../cuts"
import { arch, ellipse } from "../shapes"
import type { Cutter, Glass } from "../sheet"
import type { Character } from "./character"
import { at, beam, cells, glow, range, slab, upright } from "./tools"

const HEART = { x: 16, y: 18 }
const GILT = ["#a8803e", "#b48c48", "#9a7236"]
const byHeart = glow(HEART.x, HEART.y, 13, 0.26, 0.56)

/** The same once more, turned about the middle of the room. */
const turned =
  (cut: Cutter): Cutter =>
  (points, glass) => {
    const over = (value: number, i: number) =>
      2 * at(i % 2 ? HEART.y : HEART.x) - value
    const { light, cut: how } = glass
    const other: Glass = {
      ...glass,
      ...(typeof light === "function" && {
        light: (x: number, y: number) => light(over(x, 0), over(y, 1)),
      }),
      ...(how && {
        cut: (x: number, y: number) => how(over(x, 0), over(y, 1)),
      }),
    }
    cut(points.map(over), other)
  }

/** What is seen of the world from the upper half: a tower by day. */
const view = (cut: Cutter, isNight: boolean) => {
  const sky = isNight
    ? ["#4a4690", "#524e9c", "#423e84", "#5e58a8"]
    : ["#e0a45c", "#e8b26c", "#d8964e", "#f0c27e"]
  const land = isNight ? ["#2e6470", "#367080"] : ["#6e8a4e", "#7a965a"]
  const tower = isNight ? ["#8a94c4", "#949ece"] : ["#a8607a", "#b26c84"]
  cut(arch(at(9), at(15.6), at(13), at(12.4)), {
    colors: GILT,
    light: 0.5,
    unlit: 0.62,
    cut: fan(at(9), at(10), 26),
    lead: 7,
  })
  cut(arch(at(9), at(15.2), at(11.8), at(11.4)), {
    colors: sky,
    light: 0.78,
    unlit: 0.36,
    shines: true,
    cut: fan(at(11.6), at(10), 14, [at(2.6), at(5)]),
    lead: 6,
  })
  const shines = { unlit: 0.38, shines: true, lead: 5 }
  cut(ellipse(at(11.6), at(10), at(1.4)), {
    colors: [isNight ? "#f0ecd0" : "#fff0b0"],
    light: 0.95,
    ...shines,
  })
  cut(
    cells(
      3.3,
      15.1,
      3.3,
      13,
      4.6,
      12.4,
      6,
      12.2,
      7.6,
      12.5,
      9.4,
      13.1,
      11,
      12.9,
      12.4,
      12.5,
      13.6,
      12.7,
      14.7,
      13.2,
      14.7,
      15.1,
    ),
    { colors: land, light: 0.66, cut: upright(90), ...shines },
  )
  cut(cells(5.4, 13, 5.7, 8.4, 7.9, 8.4, 8.2, 13), {
    colors: tower,
    light: 0.7,
    cut: shards(44, 2),
    ...shines,
  })
  cut(cells(5.2, 8.5, 6.8, 5.6, 8.4, 8.5), {
    colors: land,
    light: 0.7,
    ...shines,
  })
  cut(cells(6.4, 10.6, 6.4, 9.6, 6.8, 9.2, 7.2, 9.6, 7.2, 10.6), {
    colors: ["#ffe08a"],
    light: 1,
    ...shines,
  })
}

/** What holds the ledges of the upper half, and hangs down from those of the lower. */
const holders = (cut: Cutter) => {
  for (const [left, right, row] of [
    [8, 13, 13],
    [24, 29, 13],
    [16, 21, 10],
    [10, 15, 7],
    [21, 24, 8],
  ]) {
    cut(
      cells(
        left + 0.2,
        row + 0.6,
        right - 0.2,
        row + 0.6,
        right - 1,
        row + 1.2,
        (left + right) / 2,
        row + 1.9,
        left + 1,
        row + 1.2,
      ),
      {
        colors: GILT,
        light: 0.48,
        unlit: 0.68,
        isSoft: true,
        cut: upright(46),
        lead: 5,
      },
    )
  }
}

/** The Room That Answers Back: day above and night below, and each has the other's tower. */
export const contraryRoom: Character = {
  hues: {
    wall: ["#3e3a66", "#464272", "#36325a", "#504c80"],
    column: ["#605c8c", "#6a6696"],
    niche: ["#4a4676", "#545080"],
    deep: ["#221e40", "#282448"],
  },
  stone: ["#433a56", "#4b4260", "#3b324c", "#554c6c"],
  window: null,
  shine: { x: at(9), y: at(9) },
  sun: { x: at(12), y: -300 },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  back(cut) {
    // Lozenges, half of them light and half of them dark, as on the back of a card
    slab(cut, [0, 3, 32, 33], {
      colors: ["#3a3664", "#423e6e", "#343058", "#4c4878"],
      light: byHeart,
      unlit: 0.62,
      cut: (x, y) =>
        (Math.floor((x + y) / 120) + 90) * 200 + Math.floor((x - y) / 120) + 90,
      inner: 2.6,
    })
    view(cut, false)
    view(turned(cut), true)
    for (const half of [cut, turned(cut)]) {
      holders(half)
      // A sash from one corner to the middle
      beam(half, [31, 7, 24, 13, 19.4, 16.4], [5, 9, 5], {
        colors: ["#7a5a9a", "#8664a6"],
        light: 0.46,
        unlit: 0.62,
      })
      range(0, 3).forEach((i) => {
        half(ellipse(at(28.6 - i * 2.4), at(9.1 + i * 2), 10), {
          colors: GILT,
          light: 0.56,
          lead: 3.4,
        })
      })
    }
    cut(ellipse(at(HEART.x), at(HEART.y), at(3), at(3), 36), {
      colors: GILT,
      light: 0.5,
      unlit: 0.62,
      cut: fan(at(HEART.x), at(HEART.y), 20),
      lead: 6,
    })
  },
}
