import { CELL } from "@/src/sim/grid"
import { fan, shards, strips } from "../cuts"
import { box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"

const at = (cells: number) => cells * CELL
const BRASS = ["#8a6430", "#9a7238", "#7c5a34"]
const GLOW = { x: at(16), y: at(13.4) }

/** A rod of brass that holds something, so that nothing hangs by itself. */
const rod = (cut: Cutter, points: readonly number[], wide = 8) =>
  cut(limb(points.map(at), [wide, wide]), {
    colors: BRASS,
    light: 0.52,
    unlit: 0.75,
    cut: strips(Math.PI / 2, 70),
    lead: 4.4,
  })

/** Light along the edge of a bulb, as on any glass that is round. */
const gleam = (cut: Cutter, points: readonly number[], wide: number) =>
  cut(limb(points.map(at), [2, wide, wide, 2]), {
    colors: ["#a8e0d8", "#c0ece0"],
    light: 0.56,
    unlit: 0.66,
    isSoft: true,
    cut: strips(Math.PI / 2, 64),
    lead: 4,
  })

/** The egg waits in its cup, as big as a hut, seen through the glass. */
const egg = (cut: Cutter) => {
  const { x } = GLOW
  const foot = at(15.7)
  cut(
    [
      x - 40,
      foot - 90,
      x + 40,
      foot - 90,
      x + 26,
      foot - 24,
      x + 104,
      foot,
      x - 104,
      foot,
      x - 26,
      foot - 24,
    ],
    {
      colors: ["#3f6a94", "#4a78a0", "#365e88"],
      light: 0.5,
      unlit: 0.6,
      cut: strips(0, 40),
      lead: 5,
    },
  )
  cut(
    [
      x - 98,
      at(12.6),
      x - 84,
      at(10.9),
      x - 40,
      at(9.8),
      x,
      at(9.55),
      x + 40,
      at(9.8),
      x + 84,
      at(10.9),
      x + 98,
      at(12.6),
      x + 80,
      at(13.8),
      x,
      at(14.3),
      x - 80,
      at(13.8),
    ],
    {
      colors: ["#f0d8b0", "#e8c89c", "#f6e4c4"],
      light: 0.62,
      unlit: 0.42,
      shines: true,
      isSoft: true,
      cut: shards(62, 7),
      lead: 6,
    },
  )
  cut(
    [
      x - 116,
      at(12.9),
      x + 116,
      at(12.9),
      x + 84,
      at(14.1),
      x + 36,
      at(14.6),
      x - 36,
      at(14.6),
      x - 84,
      at(14.1),
    ],
    {
      colors: ["#4f86ac", "#5a94b8", "#457a9e"],
      light: 0.52,
      unlit: 0.6,
      cut: strips(0, 38),
      lead: 6,
    },
  )
  // It is asleep.
  for (const side of [-1, 1]) {
    cut(
      limb(
        [
          x + side * 46,
          at(11.5),
          x + side * 30,
          at(11.66),
          x + side * 14,
          at(11.5),
        ],
        [3, 5, 3],
      ),
      {
        colors: ["#5a3448"],
        light: 0.3,
        lead: 2,
      },
    )
  }
}

export const eggTimer: Character = {
  hues: {
    wall: ["#1f5058", "#245a5e", "#1c4854", "#2a6260"],
    column: ["#3c7a74", "#4a867c"],
    niche: ["#2f6c6c", "#387874"],
    deep: ["#16383f", "#1a4044"],
  },
  stone: ["#4a2f38", "#54363c", "#422a38", "#5c3e40"],
  window: null,
  shine: GLOW,
  sun: { x: at(27), y: -420 },
  hasNave: false,
  hasLamps: false,
  hasChains: false,
  hasRoses: false,
  back(cut) {
    // Panes of the two bulbs, bent around their middles
    cut(box(at(2), 0, at(28), at(8)), {
      colors: ["#2a6a70", "#317678", "#246068", "#3a8280"],
      light: (x, y) =>
        0.3 + 0.16 * Math.exp(-((x - at(16)) ** 2 + (y - at(3)) ** 2) / 200000),
      unlit: 0.62,
      cut: fan(at(16), at(9), 26, [at(3), at(6), at(9)]),
      inner: 2.6,
    })
    cut(box(at(4), at(8), at(24), at(8)), {
      colors: ["#2f7074", "#387e7c", "#28646c", "#40887e"],
      light: (x, y) =>
        0.3 + 0.2 * Math.exp(-((x - GLOW.x) ** 2 + (y - GLOW.y) ** 2) / 130000),
      unlit: 0.62,
      cut: fan(at(16), at(8), 26, [at(3), at(5.4), at(7.6)]),
      inner: 2.6,
    })
    egg(cut)
    gleam(cut, [6.1, 14.9, 5.7, 13.6, 6, 12, 7.3, 10.7], 11)
    gleam(cut, [25.9, 14.9, 26.3, 13.6, 26, 12, 24.7, 10.7], 11)
    gleam(cut, [2, 2.6, 4, 1.8, 6, 1.6, 8, 1.6], 9)
    gleam(cut, [30, 2.6, 28, 1.8, 26, 1.6, 24, 1.6], 9)
    // What holds the platforms: a ring over the sand, and one in the neck
    rod(cut, [11.6, 4.1, 10, 0.9])
    rod(cut, [20.4, 4.1, 22, 0.9])
    rod(cut, [11.4, 12.1, 9.6, 9.3])
    rod(cut, [13.3, 10.1, 12.4, 8.9])
    rod(cut, [20.6, 12.1, 22.4, 9.3])
    rod(cut, [9.2, 13.2, 5, 15.2])
    rod(cut, [22.8, 13.2, 27, 15.2])
  },
  front(cut) {
    // The frame that the timer stands in: turned posts of brass in the stone
    for (const x of [2.2, 29.8]) {
      cut(limb([at(x), at(6.2), at(x), at(17.4)], [22, 22]), {
        colors: BRASS,
        light: 0.46,
        unlit: 0.7,
        cut: strips(Math.PI / 2, 58),
        lead: 6,
      })
      for (const y of [6.7, 9.4, 12.1, 14.8, 17.2]) {
        cut(ellipse(at(x), at(y), 38, 17, 20), {
          colors: ["#b08a42", "#a07c3a"],
          light: 0.52,
          unlit: 0.72,
          cut: fan(at(x), at(y), 6),
          lead: 5,
        })
      }
    }
  },
}
