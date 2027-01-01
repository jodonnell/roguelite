import { bricks, fan, shards, strips } from "../cuts"
import { ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Picture } from "./picture"

const LEAF = ["#3f9a6a", "#5cae5a", "#2f8a7a", "#86b04a"]
const BARK = {
  colors: ["#8a4a7a", "#a85a72", "#74407e"],
  light: 0.72,
  isSoft: true,
}
const GOLD = ["#f2b236", "#ffcc55", "#e89a28"]
/** What those are painted on whom everybody has forgotten but the notary. */
const GROUNDS = ["#3a6aa8", "#7a4aa0", "#2f8a8a", "#a8506a"]
const SUN = -560

/** Who is on the tree, from the first of them down to those who get what is left. */
const PEOPLE = [
  [0, -690, 1.16],
  [-170, -610, 1],
  [170, -610, 1],
  [-300, -470, 1],
  [300, -470, 1],
  [-112, -474, 0.94],
  [112, -474, 0.94],
] as const
/** Nobody has been put in there yet. */
const BLANKS = [
  [-360, -292, 0.96],
  [-206, -312, 0.96],
  [206, -312, 0.96],
  [360, -292, 0.96],
] as const

/** A leaf on both sides of it, and a frame of gold. */
const frame = (cut: Cutter, x: number, y: number, size: number) => {
  for (const side of [-1, 1]) {
    cut(
      limb(
        [
          x + side * 30 * size, y + 34 * size, x + side * 66 * size,
          y + 30 * size, x + side * 92 * size, y - 4 * size,
        ], // prettier-ignore
        [6 * size, 24 * size, 3],
      ),
      { colors: LEAF, light: 0.72, cut: strips(0.5 * side, 30), lead: 4 },
    )
  }
  cut(ellipse(x, y, 58 * size, 68 * size), {
    colors: GOLD,
    light: 0.84,
    cut: fan(x, y, 10),
    lead: 5,
  })
}

/** Somebody of the family, as they all look from afar: a head, a collar, a hat. */
const person = (cut: Cutter, [x, y, size]: readonly number[], i: number) => {
  frame(cut, x, y, size)
  cut(ellipse(x, y, 45 * size, 55 * size), {
    colors: [GROUNDS[i % GROUNDS.length]],
    light: 0.62,
    lead: 4,
  })
  const to = (points: readonly number[]) =>
    points.map((value, at) => value * size + (at % 2 ? y : x))
  cut(to([-33, 36, -22, 14, 0, 8, 22, 14, 33, 36, 18, 48, -18, 48]), {
    colors: ["#c8a0c8", "#e0c0a0"],
    light: 0.7,
    cut: (px) => (px < x ? 0 : 1),
    lead: 3.4,
  })
  cut(ellipse(x, y - 8 * size, 17 * size, 20 * size), {
    colors: ["#f0c8a8"],
    light: 0.84,
    lead: 3.4,
  })
  const hats = [
    [-22, -20, -15, -42, 0, -32, 15, -42, 22, -20],
    [-26, -20, -12, -24, -10, -44, 10, -44, 12, -24, 26, -20],
    [-22, -12, -20, -34, 0, -44, 20, -34, 22, -12, 12, -26, -12, -26],
  ]
  cut(to(hats[i % hats.length]), {
    colors: [GOLD[i % 3]],
    light: 0.8,
    lead: 3.4,
  })
}

/** All of the family, each in a place of their own, and some places still to be had. */
export const familyTree: Picture = {
  shape: "arch",
  width: 940,
  height: 800,
  draw(cut, outline) {
    cut(outline, {
      colors: ["#3f6ab0", "#5a62b8", "#4a86b8", "#8a78c0", "#e0a888"],
      light: (x, y) =>
        0.44 + 0.36 * Math.exp(-(x * x * 0.7 + (y - SUN) ** 2) / 62000),
      cut: fan(0, SUN, 16, [150, 260, 380, 520]),
      lead: 8,
    })
    cut(
      [
        -480, 20, -480, -110, -300, -160, -120, -120, 0, -160, 160, -120, 300,
        -165, 480, -110, 480, 20,
      ], // prettier-ignore
      { colors: LEAF, light: 0.5, cut: shards(92, 8) },
    )
    cut(
      [
        -100, -30, -46, -140, -36, -290, -24, -470, 24, -470, 38, -290, 50, -140,
        104, -30, 30, -52, -26, -50,
      ], // prettier-ignore
      { ...BARK, cut: bricks(4000, 58) },
    )
    const limbs: readonly (readonly [number[], number[]])[] = [
      [[0, -440, 4, -560, 0, -640], [20, 15, 9]],
      [[0, -250, 110, -330, 220, -390, 300, -430], [24, 20, 14, 8]],
      [[0, -400, 90, -500, 170, -560], [20, 15, 8]],
      [[0, -170, 140, -214, 290, -220, 360, -240], [26, 20, 14, 8]],
    ] // prettier-ignore
    for (const [points, widths] of limbs) {
      for (const side of [-1, 1]) {
        cut(
          limb(
            points.map((v, i) => (i % 2 ? v : v * side)),
            widths,
          ),
          {
            ...BARK,
            cut: strips(0.6 * side, 70),
          },
        )
      }
    }
    for (const [x, y, size] of BLANKS) {
      frame(cut, x, y, size)
      cut(ellipse(x, y, 45 * size, 55 * size), {
        colors: ["#f4e4c0", "#e8d4b0"],
        light: 0.74,
        cut: strips(0.4, 50),
        lead: 4,
      })
    }
    PEOPLE.forEach((one, i) => person(cut, one, i))
  },
}
