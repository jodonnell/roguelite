import { bricks, fan, strips } from "../cuts"
import { arch, ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, cells, level, range, slab, upright } from "./tools"

const OAK = ["#6a4a44", "#785448", "#5e4040"]
const HEMP = ["#a08868", "#b09874"]
/** Bells of the same metal as the great one, or of the gold of its bands. */
const METALS = [
  ["#5a9aa8", "#6aaab4", "#4c8a9c"],
  ["#d8a048", "#e4b05c", "#c89040"],
  ["#7a8cc4", "#8a9cd0", "#6a7cb6"],
]

/** Hung by its crown at `y`, so many cells high. */
const bell = (cut: Cutter, x: number, y: number, high: number, i: number) => {
  const half = high * 0.46
  const colors = METALS[i % METALS.length]
  cut(ellipse(at(x), at(y + high + 0.02), 11 * high, 11 * high, 10), {
    colors: ["#c8a868"],
    light: 0.5,
    lead: 5,
  })
  cut(
    cells(
      ...[
        [-0.3, 0.16],
        [0, 0.08],
        [0.3, 0.16],
        [0.52, 0.42],
        [0.62, 0.72],
        [1, 1],
        [-1, 1],
        [-0.62, 0.72],
        [-0.52, 0.42],
      ].flatMap(([aside, down]) => [x + aside * half, y + down * high]),
    ),
    {
      colors,
      light: 0.72,
      unlit: 0.42,
      shines: true,
      cut: fan(at(x), at(y), 14, [at(high * 0.5), at(high * 0.8)]),
      lead: 6,
    },
  )
  beam(cut, [x, y - 0.1, x, y + high * 0.12], 6, { colors: OAK })
}

/** So far along its beam, how large each bell is, and how far down its rope goes. */
const PEAL = [
  { row: 2.6, bells: [2.4, 1.9, 1.5] },
  { row: 7.4, bells: [1.7, 1.4, 1.2] },
] as const

const peal = (cut: Cutter, side: 1 | -1) => {
  const to = (far: number) => (side < 0 ? far : 32 - far)
  // Posts, and a cross between them, as in the frame of any belfry
  for (const far of [1.5, 8.3]) {
    beam(cut, [to(far), 1, to(far), 16], 17, {
      colors: OAK,
      light: 0.42,
      cut: level(170),
    })
  }
  beam(cut, [to(1.7), 15.4, to(8.1), 11.4], 9, { colors: OAK, light: 0.36 })
  beam(cut, [to(1.7), 11.4, to(8.1), 15.4], 9, { colors: OAK, light: 0.36 })
  PEAL.forEach(({ row, bells }, tier) => {
    let far = 2.95
    bells.forEach((high, i) => {
      const x = to(far)
      // Its rope, with a woolen grip, ends where a hand would find it
      beam(cut, [x, row + high, x + 0.1, 13.2 - i * 0.5], 2.4, {
        colors: HEMP,
        light: 0.4,
        lead: 3.4,
      })
      beam(cut, [x + 0.1, 12 - i * 0.5, x + 0.1, 13.2 - i * 0.5], 7, {
        colors: METALS[(i + tier) % 3],
        light: 0.46,
        cut: strips(0.7, 16),
      })
      bell(cut, x, row + 0.1, high, i + tier)
      far += high * 0.5 + (bells[i + 1] ?? 0) * 0.5 + 0.35
    })
    slab(
      cut,
      [
        Math.min(to(1.1), to(8.7)),
        row - 0.35,
        Math.max(to(1.1), to(8.7)),
        row + 0.2,
      ],
      { colors: OAK, light: 0.46, cut: upright(130) },
    )
  })
}

/** Where the bells of the castle hang, all around the great one that cracked. */
export const bellChamber: Character = {
  hues: {
    wall: ["#1f3a52", "#25445a", "#1c334c", "#294a5e"],
    column: ["#3c6478", "#467084"],
    niche: ["#2c5064", "#345a6e"],
    deep: ["#16283c", "#1a3044"],
  },
  hasNave: false,
  back(cut) {
    // Only beside the great window
    for (const [left, right] of [
      [1, 8.4],
      [23.6, 31],
    ]) {
      slab(cut, [left, 1, right, 16], {
        colors: ["#223e56", "#28485e", "#1e3650"],
        light: 0.4,
        unlit: 0.72,
        cut: bricks(150, 78, 3),
        inner: 2,
      })
    }
    // Slits, for the sound to get out
    for (const x of [4.9, 27.1]) {
      cut(arch(at(x), at(10.8), at(1.5), at(9.4)), {
        colors: ["#0e1a2c"],
        light: 0.2,
      })
      for (const y of range(2.4, 10.2, 0.9)) {
        slab(cut, [x - 0.72, y, x + 0.72, y + 0.24], {
          colors: ["#3a5e78"],
          light: 0.4,
          lead: 4,
        })
      }
    }
    peal(cut, -1)
    peal(cut, 1)
  },
}
