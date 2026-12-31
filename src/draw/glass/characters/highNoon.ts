import { fan, shards } from "../cuts"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import { scatter } from "../noise"
import type { Character } from "./character"
import {
  at,
  beam,
  cells,
  glow,
  level,
  range,
  slab,
  UNDER_LIP,
  upright,
} from "./tools"

const SUN = { x: 16, y: 9.4 }
const IRON = ["#3f6058", "#486a60", "#37564f"]
const LEAF = ["#4a7c4c", "#568a54", "#3f6e46"]
const CLAY = ["#8a5c44", "#96664c", "#7c523e"]
const bySun = glow(SUN.x, SUN.y, 14, 0.3, 0.6)

/** A table of iron, with legs down to whatever stands under it. */
const stand = (
  cut: Cutter,
  [left, right, row, foot]: readonly [number, number, number, number],
  legs: readonly number[],
) => {
  for (const x of legs) {
    beam(cut, [x, row + 0.4, x, foot], 7, { colors: IRON, cut: level(120) })
    // Something always climbs.
    for (const y of range(row + 1.2, foot - 0.5, 1.1)) {
      const way = Math.round(y * 10) % 2 ? 1 : -1
      cut(
        cells(
          x,
          y,
          x + way * 0.35,
          y - 0.32,
          x + way * 0.85,
          y - 0.2,
          x + way * 0.45,
          y + 0.12,
        ),
        {
          colors: LEAF,
          light: 0.48,
          lead: 3.2,
        },
      )
    }
  }
  slab(cut, [left, row, right, row + 0.5], {
    colors: IRON,
    light: 0.52,
    cut: upright(38),
    inner: 2.2,
  })
}

/** They look up to it, whatever it does to them. */
const sunflower = (cut: Cutter, x: number, foot: number, high: number) => {
  const lean = Math.sign(SUN.x - x) * 0.5
  const top = foot - high
  beam(
    cut,
    [x, foot - 0.7, x - lean * 0.4, foot - high * 0.5, x + lean, top],
    [6, 5, 4],
    {
      colors: LEAF,
      light: 0.48,
    },
  )
  for (const side of [-1, 1]) {
    const y = foot - high * (side > 0 ? 0.4 : 0.55)
    cut(
      cells(
        x,
        y,
        x + side * 0.6,
        y - 0.6,
        x + side * 1.3,
        y - 0.3,
        x + side * 0.6,
        y + 0.1,
      ),
      {
        colors: LEAF,
        light: 0.5,
        lead: 3.6,
      },
    )
  }
  const petals = range(0, 21).flatMap((i) => {
    const turn = (i / 22) * Math.PI * 2
    const far = i % 2 ? 0.62 : 0.94
    return [x + lean + Math.cos(turn) * far, top + Math.sin(turn) * far]
  })
  cut(cells(...petals), {
    colors: ["#c89a3c", "#d4a648", "#bc8e34"],
    light: 0.56,
    unlit: 0.66,
    cut: fan(at(x + lean), at(top), 11),
    lead: 4.4,
  })
  cut(ellipse(at(x + lean), at(top), 24), {
    colors: ["#5c4034", "#66483a"],
    light: 0.46,
    cut: shards(16, 2),
    inner: 1.6,
    lead: 3.6,
  })
  cut(
    cells(
      x - 0.75,
      foot - 0.95,
      x + 0.75,
      foot - 0.95,
      x + 0.5,
      foot,
      x - 0.5,
      foot,
    ),
    { colors: CLAY, light: 0.5, cut: level(26), lead: 4.4 },
  )
}

/** Always Noon: a hothouse, and a sun that was asked to stay. */
export const highNoon: Character = {
  hues: {
    wall: ["#2f5450", "#365e58", "#2a4b49", "#406860"],
    column: ["#4c7068", "#567a70"],
    niche: ["#38605a", "#426a62"],
    deep: ["#1d3434", "#223c3a"],
  },
  stone: ["#3c3a42", "#44414a", "#34323a", "#4e4a50"],
  window: null,
  shine: { x: at(SUN.x), y: at(SUN.y) },
  sun: { x: at(SUN.x), y: -120 },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  hasLamps: false,
  back(cut) {
    // Panes from the ground to the roof. Those that are lit are high up.
    slab(cut, [0, 0, 32, 34], {
      colors: ["#386a68", "#407470", "#325f60", "#4a7c70"],
      light: (x, y) =>
        bySun(x, y) * (0.86 + 0.14 * scatter(Math.floor(x / 60), 3)),
      unlit: 0.62,
      cut: (x, y) =>
        Math.floor(x / 96) +
        5 +
        Math.floor((y + Math.abs(x - at(16)) * 0.5) / 128) * 40,
      inner: 3,
    })
    cut(ellipse(at(SUN.x), at(SUN.y), at(5.4), at(5.4), 44), {
      colors: ["#f0c06c", "#f8d084", "#e4b058", "#fcdc9c"],
      light: glow(SUN.x, SUN.y, 6, 0.6, 0.95),
      unlit: 0.4,
      shines: true,
      cut: fan(at(SUN.x), at(SUN.y), 18, [at(1.8), at(3.6)]),
      lead: 6,
    })
    // Ribs of iron, that meet under the ridge
    for (const x of [3, 9.5, 22.5, 29]) {
      const side = Math.sign(16 - x)
      const roof = 16 - Math.abs(16 - x)
      beam(cut, [x, 34, x, roof + 3, x + side * 1.4, roof], [10, 9, 7], {
        colors: IRON,
        light: 0.44,
        cut: level(150),
      })
    }
    for (const row of [14, 20.4, 27])
      slab(cut, [1, row, 31, row + 0.28], {
        colors: IRON,
        light: 0.4,
        cut: upright(160),
      })

    sunflower(cut, 2.6, 34, 5)
    sunflower(cut, 29.4, 34, 5.8)
    sunflower(cut, 13.6, 34, 3.6)
    sunflower(cut, 18.2, 34, 4.4)
    sunflower(cut, 6.8, 25, 3.4)
    sunflower(cut, 25.2, 25, 3)
    sunflower(cut, 7.4, 19, 3)

    stand(cut, [4, 10, 31, 34], [4.5, 9.5])
    stand(cut, [22, 28, 31, 34], [22.5, 27.5])
    stand(cut, [11, 21, 28, 34], [11.5, 20.5])
    stand(cut, [4, 10, 25, 31], [4.5, 9.5])
    stand(cut, [22, 28, 25, 31], [22.5, 27.5])
    stand(cut, [12, 20, 22, 28], [12.5, 19.5])
    stand(cut, [5, 11, 19, 25], [5.5, 9.3])
    stand(cut, [21, 27, 19, 25], [22.7, 26.5])
    stand(cut, [11, 15, 16, 22], [12.4, 14.5])
    stand(cut, [17, 21, 16, 22], [17.5, 19.6])
    stand(cut, [7, 11, 13, 19], [7.5, 10.5])
    stand(cut, [20, 24, 13, 19], [21.4, 23.5])
    stand(cut, [10, 13, 10, 16], [11.4, 12.6])
    stand(cut, [19, 22, 10, 16], [19.5, 20.6])
    // The highest hang from the ridge.
    for (const x of [14.4, 17.6])
      beam(cut, [x, 0, x, 7.2], 6, { colors: IRON, cut: level(90) })
    stand(cut, [13, 19, 7, 7.5], [])
    stand(cut, [14, 18, 4, 4.5], [])
  },
  front(cut) {
    // Beds of earth, with whatever comes up in them
    slab(cut, [1, 34 + UNDER_LIP, 31, 34.8], {
      colors: ["#584234", "#624a3a", "#4c3a30"],
      light: 0.44,
      cut: shards(44, 4),
      inner: 2,
    })
    slab(cut, [1, 34.8, 31, 35.1], {
      colors: IRON,
      light: 0.46,
      cut: upright(130),
    })
  },
}
