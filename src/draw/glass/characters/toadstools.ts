import { fan, shards, strips } from "../cuts"
import { arch, box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, board, cells, waking } from "./joinery"

const WOOD = { colors: ["#5a4a50", "#64545a", "#504248"] }
const BRASS = { colors: ["#a07a3c", "#ae8844", "#927034"], light: 0.54 }
const STALK = ["#6c6a66", "#74716a", "#64625e"]
const REEDS = ["#3c6a5a", "#447462", "#345e52"]
const CAPS = [
  ["#3f8a88", "#4a9692", "#367c7e"],
  ["#8a6ab0", "#9676bc", "#7c5ea2"],
  ["#b0843c", "#bc9046", "#a07834"],
]

/** A stool: its cap is flat, as it was sat on, and its stalk stands in the bog. */
const stool = (
  cut: Cutter,
  [from, to, y]: readonly [number, number, number],
  foot: number,
  i: number,
) => {
  const middle = (from + to) / 2
  const thick = Math.min(0.75, (to - from) / 7)
  cut(
    cells([
      middle - thick * 0.7,
      y + 0.6,
      middle - thick * 0.6,
      (y + foot) / 2,
      middle - thick * 1.3,
      foot,
      middle + thick * 1.3,
      foot,
      middle + thick * 0.6,
      (y + foot) / 2,
      middle + thick * 0.7,
      y + 0.6,
    ]),
    {
      // No pillar: one walks past it
      colors: STALK,
      light: 0.34,
      unlit: 0.62,
      cut: strips(0.12, 26),
      lead: 6,
    },
  )
  // Its frill, and the gills under the cap
  cut(
    cells([
      from + 0.3,
      y + 0.7,
      to - 0.3,
      y + 0.7,
      middle + thick * 0.6,
      y + 1.3,
      middle - thick * 0.6,
      y + 1.3,
    ]),
    {
      colors: STALK,
      light: 0.38,
      unlit: 0.62,
      cut: fan(at(middle), at(y + 2.4), 46),
      lead: 5,
      inner: 2,
    },
  )
  cut(
    cells([
      from,
      y,
      to,
      y,
      to + 0.12,
      y + 0.5,
      to - 0.3,
      y + 0.86,
      from + 0.3,
      y + 0.86,
      from - 0.12,
      y + 0.5,
    ]),
    {
      colors: CAPS[i % CAPS.length],
      light: 0.52,
      unlit: 0.66,
      cut: strips(0.1, 50),
      lead: 6,
    },
  )
  for (let x = from + 0.7; x < to - 0.3; x += 1.1) {
    cut(ellipse(at(x), at(y + 0.56), 9, 6, 10), {
      colors: ["#e0d8b8"],
      light: 0.62,
      lead: 3,
    })
  }
}

const reeds = (cut: Cutter, x: number, foot: number, seed: number) => {
  for (let i = 0; i < 4; i += 1) {
    const from = x + i * 0.34
    const lean = ((i * 5 + seed) % 7) / 7 - 0.4
    const top = foot - 2.6 - ((i * 3 + seed) % 5) * 0.5
    cut(
      limb(
        cells([
          from,
          foot,
          from + lean * 0.4,
          (foot + top) / 2,
          from + lean,
          top,
        ]),
        [7, 5, 2],
      ),
      {
        colors: REEDS,
        light: 0.42,
        unlit: 0.62,
        lead: 4,
      },
    )
    if (i % 2) continue
    cut(ellipse(at(from + lean), at(top + 0.2), 8, 25, 14), {
      colors: ["#7a5a48"],
      light: 0.46,
      unlit: 0.62,
      lead: 4,
    })
  }
}

/** All princesses that were shortly with somebody else. */
const portraits = (cut: Cutter) => {
  for (const [i, x] of [8.6, 12.2, 15.8].entries()) {
    const y = 6.6 - i * 0.3
    beam(cut, [x, y - 2, x, y - 1.2], 0.08, BRASS)
    cut(ellipse(at(x), at(y), at(1.12), at(1.4), 26), {
      ...BRASS,
      light: 0.48,
      cut: fan(at(x), at(y), 14),
      lead: 6,
    })
    cut(ellipse(at(x), at(y), at(0.86), at(1.14), 26), {
      colors: [
        ["#4a5c94", "#54669e"],
        ["#6a4a80", "#74548a"],
        ["#3c6e78", "#467882"],
      ][i],
      light: 0.44,
      unlit: 0.62,
      cut: shards(48, i + 2),
      lead: 4,
    })
    // Seen from behind, on their way out
    cut(
      cells([
        x - 0.6,
        y + 0.98,
        x - 0.34,
        y + 0.2,
        x + 0.34,
        y + 0.2,
        x + 0.6,
        y + 0.98,
      ]),
      {
        colors: ["#8a7a9a"],
        light: 0.46,
        lead: 4,
      },
    )
    cut(ellipse(at(x), at(y - 0.2), at(0.36), at(0.4), 16), {
      colors: [["#b08a4c"], ["#8a5a48"], ["#a8a07c"]][i],
      light: 0.48,
      cut: strips(0, 15),
      lead: 4,
      inner: 2,
    })
    cut(
      cells([
        x - 0.24,
        y - 0.56,
        x - 0.26,
        y - 0.86,
        x,
        y - 0.7,
        x + 0.26,
        y - 0.86,
        x + 0.24,
        y - 0.56,
      ]),
      {
        ...BRASS,
        light: 0.6,
        lead: 3,
      },
    )
  }
}

/** The counter, on a toadstool of its own. Nobody has been behind it for years. */
const counter = (cut: Cutter) => {
  stool(cut, [24, 31, 8], 17, 1)
  // A grille with a blind, on which it says that they will be right back
  for (const x of [24.3, 30.4]) {
    board(cut, [x, 4.4, 0.34, 3.6], { ...WOOD, light: 0.46 })
  }
  cut(arch(at(27.5), at(8), at(5.6), at(3.9)), {
    colors: ["#38305c", "#403764"],
    light: 0.36,
    unlit: 0.62,
    cut: strips(0, 40),
    lead: 6,
  })
  for (let x = 25.6; x < 29.8; x += 0.62) {
    beam(cut, [x, 4.6, x, 7.4], 0.07, BRASS)
  }
  board(cut, [24.1, 4.1, 6.8, 0.5], { ...WOOD, light: 0.5 })
  cut(cells([26.2, 5.2, 28.7, 5.06, 28.8, 6.3, 26.3, 6.42]), {
    colors: ["#c8bc98"],
    light: 0.52,
    unlit: 0.62,
    cut: strips(Math.PI / 2 - 0.05, 22),
    lead: 4.5,
    inner: 1.6,
  })
}

/** Which number is being served. It is a 3, and has been for long. */
const sign = (cut: Cutter) => {
  for (const x of [41.6, 45.4]) {
    beam(cut, [x, x < 42 ? 1.9 : 1.2, x, 4.2], 0.1, BRASS)
  }
  board(cut, [41, 4, 5, 0.5], { ...BRASS, light: 0.56 })
  cut(box(at(41.4), at(4.45), at(4.2), at(1.9)), {
    colors: ["#2c3c60", "#324468"],
    light: 0.5,
    unlit: 0.7,
    cut: strips(0, 84),
    lead: 6,
  })
  cut(
    limb(
      cells([
        42.9, 4.8, 43.7, 4.75, 43.9, 5.1, 43.4, 5.35, 43.9, 5.6, 43.7, 6, 42.9,
        6,
      ]),
      [7],
    ),
    {
      colors: ["#f0d078"],
      light: 0.9,
      unlit: 0.75,
      lead: 2.5,
    },
  )
}

const window = (cut: Cutter, x: number, foot: number, high: number) => {
  cut(arch(at(x), at(foot), at(4.4), at(high)), {
    ...WOOD,
    light: 0.44,
    cut: fan(at(x), at(foot - high + 2.2), 20),
    lead: 7,
  })
  cut(arch(at(x), at(foot - 0.3), at(3.7), at(high - 0.65)), {
    colors: ["#7ab06c", "#8cbc78", "#6aa068", "#a4c884", "#5c9470"],
    light: (_, y) => 0.76 - ((y - at(foot - high)) / at(high)) * 0.24,
    unlit: 0.38,
    shines: true,
    cut: shards(76, Math.round(x)),
    lead: 5.5,
    inner: 3.2,
  })
  // A sun that is about to go down, once more
  cut(ellipse(at(x + 0.4), at(foot - high * 0.42), at(0.9), at(0.9), 22), {
    colors: ["#f0c868", "#e8b858"],
    light: 0.9,
    unlit: 0.42,
    shines: true,
    cut: fan(at(x + 0.4), at(foot - high * 0.42), 8),
    lead: 5,
  })
  for (const u of [-0.62, 0.62]) {
    beam(cut, [x + u, foot - high + 0.5, x + u, foot - 0.3], 0.1, WOOD)
  }
}

export const toadstools: Character = {
  hues: {
    wall: ["#24424c", "#284a52", "#203a46"],
    column: ["#4c6c70"],
    niche: ["#2c5a60"],
    deep: ["#162e3a"],
  },
  stone: ["#3e4a56", "#46525e", "#36424e", "#4e5a62"],
  stoneCut: shards(98, 6),
  window: null,
  shine: { x: at(36), y: at(7) },
  sun: { x: at(38), y: -420 },
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  hasRoses: false,
  back: waking((cut) => {
    // Paper on the wall, as green as if somebody had chosen it
    cut(box(0, 0, at(64), at(14)), {
      colors: ["#24444a", "#294c50", "#203c44", "#2e5254"],
      light: 0.38,
      unlit: 0.62,
      cut: strips(0, 72),
      inner: 2.4,
    })
    // Damp has come up in it, and under the floor there is nothing but bog.
    cut(
      cells([
        0, 18, 0, 10.6, 6, 11.4, 12, 10.2, 19, 11.6, 25, 9.8, 31, 11.2, 38, 10,
        45, 11.3, 53, 10.4, 60, 11.5, 64, 10.6, 64, 18,
      ]),
      {
        colors: ["#1e3c40", "#234446", "#1a3438"],
        light: 0.34,
        unlit: 0.62,
        isSoft: true,
        cut: shards(104, 3),
        lead: 5,
        inner: 2.6,
      },
    )
    cut(box(at(21), at(14.6), at(18), at(3)), {
      colors: ["#34305c", "#3a3664", "#2c2a52"],
      light: 0.42,
      unlit: 0.66,
      cut: (x, y) =>
        Math.floor((y + Math.sin(x / 70) * 8) / 34) * 40 +
        Math.floor((x + y * 2) / 130),
      lead: 5,
    })
    window(cut, 36.4, 10.4, 7.6)
    portraits(cut)
    counter(cut)
    sign(cut)
    for (const [i, one] of (
      [
        [22, 26, 13],
        [28, 32, 12],
        [34, 38, 13],
      ] as const
    ).entries()) {
      stool(cut, one, 17, i)
    }
    stool(cut, [57, 60, 8], 14, 2)
    // Brackets that grew out of the wall
    for (const [from, y, i] of [[60, 11, 0]] as const) {
      cut(
        cells([
          from,
          y,
          63,
          y,
          63,
          y + 1.5,
          61.6,
          y + 1.1,
          from + 0.2,
          y + 0.6,
        ]),
        {
          colors: CAPS[i],
          light: 0.5,
          unlit: 0.64,
          cut: fan(at(63), at(y + 1), 26),
          lead: 6,
        },
      )
    }
    reeds(cut, 5.2, 16, 2)
    reeds(cut, 11.6, 16, 4)
    reeds(cut, 40, 14, 1)
    reeds(cut, 60.8, 14, 3)
  }),
}
