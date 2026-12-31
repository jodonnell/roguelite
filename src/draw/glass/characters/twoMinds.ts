import { bricks, fan, shards } from "../cuts"
import { arch, ellipse } from "../shapes"
import type { Cutter } from "../sheet"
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

const FACE = { x: 32, y: 7.2 }
const OAK = ["#665044", "#70584a", "#5a463e"]
const YES = ["#d8a94e", "#e4ba62", "#ca9844"]
const NO = ["#6f7fc4", "#7f8ed0", "#6070b4"]
const byFace = glow(FACE.x, FACE.y, 13, 0.22, 0.56)

/** One face of two minds: the left half is for it, and the right is against. */
const face = (cut: Cutter) => {
  const { x, y } = FACE
  cut(ellipse(at(x), at(y), at(5)), {
    colors: OAK,
    light: 0.54,
    cut: fan(at(x), at(y), 24),
    lead: 7,
  })
  for (const side of [-1, 1]) {
    const half = Array.from({ length: 17 }, (_, i) => {
      const turn = -Math.PI / 2 + (i / 16) * Math.PI
      return [
        at(x) + side * Math.cos(turn) * at(4.5),
        at(y) + Math.sin(turn) * at(4.5),
      ]
    }).flat()
    cut(half, {
      colors: side < 0 ? YES : NO,
      light: glow(x, y, 5, 0.6, 0.92),
      unlit: 0.4,
      shines: true,
      cut: fan(at(x), at(y), 14, [at(1.5), at(3.1)]),
      lead: 6,
    })
    // An eye, and what it thinks of you
    cut(
      ellipse(at(x + side * 2), at(y - 1), at(0.85), at(side < 0 ? 0.85 : 0.5)),
      {
        colors: ["#fff2d4"],
        light: 0.95,
        unlit: 0.45,
        shines: true,
        lead: 5,
      },
    )
    cut(ellipse(at(x + side * 1.8), at(y - 0.95), 18), {
      colors: ["#1c1830"],
      light: 0.3,
      lead: 2,
    })
    beam(
      cut,
      [x + side * 0.9, y - (side < 0 ? 2.5 : 1.7), x + side * 3, y - 2.4],
      [8, 6],
      { colors: OAK },
    )
    const bend = side < 0 ? 1 : -1
    beam(
      cut,
      [
        x,
        y + 2.1,
        x + side * 1.4,
        y + 2.1 - bend * 0.15,
        x + side * 2.6,
        y + 2.1 - bend * 0.9,
      ],
      [9, 8, 4],
      {
        colors: ["#3a2c44"],
        light: 0.4,
      },
    )
  }
}

/** A tall window, in the colors of the half that it is in. */
const tall = (
  cut: Cutter,
  x: number,
  colors: readonly string[],
  seed: number,
) => {
  cut(arch(at(x), at(11.4), at(3), at(6.2)), {
    colors: OAK,
    light: 0.5,
    cut: level(90),
    lead: 6,
  })
  cut(arch(at(x), at(11.1), at(2.4), at(5.6)), {
    colors,
    light: 0.66,
    unlit: 0.42,
    shines: true,
    cut: shards(76, seed),
    lead: 5,
  })
}

/** The Floor of Two Minds: a court, and one is always on the wrong side of it. */
export const twoMinds: Character = {
  hues: {
    wall: ["#363a5a", "#3e4264", "#303452", "#484a6a"],
    column: ["#585c7a", "#626684"],
    niche: ["#404668", "#4a5072"],
    deep: ["#20233a", "#262942"],
  },
  stone: ["#373350", "#3f3b5a", "#302c48", "#494260"],
  window: null,
  shine: { x: at(FACE.x), y: at(FACE.y) },
  sun: { x: at(FACE.x), y: -300 },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  back(cut) {
    for (const [from, to, colors] of [
      [0, 32, ["#4a4254", "#54495a", "#433b4e", "#5e5160"]],
      [32, 64, ["#353e66", "#3d4770", "#30385e", "#48507a"]],
    ] as const) {
      slab(cut, [from, 0, to, 16], {
        colors,
        light: byFace,
        unlit: 0.62,
        cut: bricks(128, 72, 5),
        inner: 2.4,
      })
    }
    for (const x of [18.4, 23.4]) tall(cut, x, YES, x)
    for (const x of [40.6, 45.6]) tall(cut, x, NO, x)
    face(cut)
    // Pillars for the vault, down to where the floor isn't
    for (const x of [15.4, 26.4, 37.6, 48.6]) {
      slab(cut, [x - 0.5, 3, x + 0.5, 16], {
        colors: ["#50527a", "#5a5c84", "#484a70"],
        light: 0.44,
        unlit: 0.62,
        cut: level(130),
      })
      slab(cut, [x - 0.8, 9.3, x + 0.8, 9.8], { colors: OAK, light: 0.5 })
    }
    // The clerks' desks, one on the other
    for (const [left, right, row, foot] of [
      [9, 13, 7, 10],
      [5, 9, 4, 10],
    ]) {
      slab(cut, [left, row, right, row + 0.7], {
        colors: OAK,
        light: 0.54,
        cut: upright(100),
      })
      for (const x of [left + 0.4, right - 0.4])
        beam(cut, [x, row + 0.7, x, foot], 9, { colors: OAK, cut: level(80) })
      beam(cut, [left + 0.4, foot - 0.4, right - 0.4, row + 1], 6, {
        colors: OAK,
        light: 0.44,
      })
    }
    // Benches for the public
    for (const left of [53, 57.6]) {
      slab(cut, [left, 8.7, left + 3.6, 9.1], {
        colors: OAK,
        light: 0.46,
        cut: upright(80),
      })
      slab(cut, [left, 7.4, left + 3.6, 7.8], {
        colors: OAK,
        light: 0.42,
        cut: upright(80),
      })
      for (const x of [left + 0.3, left + 3.3])
        beam(cut, [x, 7.4, x, 10], 6, { colors: OAK })
    }
  },
  front(cut) {
    // Each block that stays has a mind of its own as well.
    for (const [left, colors] of [
      [26, YES],
      [35, NO],
    ] as const) {
      slab(cut, [left, 13 + UNDER_LIP, left + 3, 13.7], {
        colors: OAK,
        light: 0.46,
        cut: upright(60),
      })
      cut(ellipse(at(left + 1.5), at(14.5), at(0.55)), {
        colors,
        light: 0.5,
        unlit: 0.7,
        cut: fan(at(left + 1.5), at(14.5), 6),
        lead: 4,
      })
    }
    for (const [from, to] of [
      [1, 14],
      [50, 63],
    ]) {
      slab(cut, [from, 10 + UNDER_LIP, to, 10.62], {
        colors: OAK,
        light: 0.42,
        cut: upright(130),
      })
      for (const x of range(from + 1, to - 1, 2)) {
        cut(cells(x - 0.3, 10.62, x + 0.3, 10.62, x, 11.2), {
          colors: from < 32 ? YES : NO,
          light: 0.44,
          lead: 3,
        })
      }
    }
  },
}
