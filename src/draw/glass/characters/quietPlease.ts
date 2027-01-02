import { bricks, fan, shards, strips } from "../cuts"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { greatLadder } from "./library"
import { at, beam, cells, glow, level, range, slab, upright } from "./tools"

const OAK = ["#54425c", "#5e4a66", "#4a3a52"]
const BRASS = ["#9c7a44", "#a8864c", "#8e6e3c"]
const PAPER = ["#a88c8c", "#b49690", "#9a8290", "#bca294"]
const PRINT = ["#343c78", "#3a4280"]
const LAMP = { x: 32, y: 3.2 }
const OWL = { x: 32, y: 11.6 }
const HALO = ["#39458e", "#424e98", "#344084"]
const PLUME = ["#b0607c", "#bc6e80", "#a05478"]
const WING = ["#d08a80", "#dc9a88", "#c47c7c"]
const INK = { colors: PRINT, light: 0.28, unlit: 0.9 }

/** The word in small, as it was printed on other days. */
const print = (cut: Cutter, x: number, foot: number, size: number) => {
  const bar = (from: number, low: number, to: number, high: number) =>
    slab(
      cut,
      [x + from * size, foot - high * size, x + to * size, foot - low * size],
      { colors: PRINT, light: 0.36, unlit: 0.8, lead: 2 },
    )
  for (const from of [0, 19.2]) {
    bar(from, 0, from + 1.6, 6.5)
    bar(from + 4.4, 0, from + 6, 6.5)
    bar(from + 1.6, 2.9, from + 4.4, 4.2)
  }
  bar(6.4, 0, 8, 6.5)
  bar(10.8, 0, 12.4, 6.5)
  bar(8, 0, 10.8, 1.5)
  bar(12.8, 0, 18.8, 1.5)
  bar(17.2, 1.5, 18.8, 2.5)
  bar(12.8, 2.5, 18.8, 4)
  bar(12.8, 4, 14.4, 5)
  bar(12.8, 5, 18.8, 6.5)
}

/** A sheet on the wall: the word, and who stood in it and was not printed on. */
const specimen = (cut: Cutter, x: number, y: number) => {
  slab(cut, [x - 0.25, y - 0.25, x + 5.45, y + 3.05], {
    colors: BRASS,
    light: 0.46,
    cut: upright(90),
  })
  slab(cut, [x, y, x + 5.2, y + 2.8], {
    colors: PAPER,
    light: 0.62,
    unlit: 0.6,
    cut: upright(156),
  })
  print(cut, x + 0.36, y + 2.3, 0.178)
  // Somebody small, in the first letter. It has its lamp with it.
  const [px, py] = [x + 0.36 + 3 * 0.178, y + 2.3]
  cut(ellipse(at(px), at(py - 0.33), 5.5), {
    colors: ["#ffdc80"],
    light: 0.95,
    unlit: 0.8,
    shines: true,
    lead: 2.4,
  })
  cut(cells(px - 0.1, py, px, py - 0.25, px + 0.1, py), {
    colors: ["#ffdc80"],
    light: 0.9,
    unlit: 0.8,
    lead: 2.4,
  })
}

/**
 * The owl that goes with the word, as it was printed: one wing before its beak, and one eye
 * shut. The other one is on the reader.
 */
const owl = (cut: Cutter) => {
  const { x, y } = OWL
  cut(ellipse(at(x), at(y - 0.6), at(6.6), at(5), 44), {
    colors: HALO,
    light: glow(x, y - 1, 7, 0.34, 0.62),
    unlit: 0.46,
    shines: true,
    cut: fan(at(x), at(y), 20),
    lead: 6,
  })
  const plume = {
    light: glow(x - 1, y - 2, 6, 0.34, 0.6),
    unlit: 0.5,
    shines: true,
    isSoft: true,
    lead: 6,
  }
  // Its body, with rows of feathers
  cut(
    cells(
      x - 2.6,
      y - 1,
      x + 2.6,
      y - 1,
      x + 4.2,
      y + 2.2,
      x + 3.8,
      16,
      x - 3.8,
      16,
      x - 4.2,
      y + 2.2,
    ),
    {
      ...plume,
      colors: ["#8c4c74", "#9a5878", "#80446e"],
      cut: bricks(64, 54, 3),
      inner: 3.4,
    },
  )
  // Its head, with two tufts
  cut(
    cells(
      x - 4.4,
      y - 5,
      x - 2,
      y - 3.9,
      x + 2,
      y - 3.9,
      x + 4.4,
      y - 5,
      x + 4.1,
      y - 1.6,
      x + 3,
      y + 0.9,
      x,
      y + 1.7,
      x - 3,
      y + 0.9,
      x - 4.1,
      y - 1.6,
    ),
    { ...plume, colors: PLUME, cut: fan(at(x), at(y + 1), 15) },
  )
  // Two great discs, one of them with a lid over its eye
  for (const side of [-1, 1]) {
    const eye = x + side * 1.75
    cut(ellipse(at(eye), at(y - 1.5), at(1.72), at(1.72), 30), {
      colors: ["#ecc080", "#f2cc90", "#e0ac74"],
      light: 0.62,
      unlit: 0.48,
      shines: true,
      cut: fan(at(eye), at(y - 1.5), 12),
      lead: 5.5,
    })
    if (side < 0) {
      cut(ellipse(at(eye), at(y - 1.5), at(0.95), at(0.95), 24), {
        colors: ["#ffce54"],
        light: 0.9,
        unlit: 0.56,
        shines: true,
        lead: 5,
      })
      cut(ellipse(at(eye + 0.16), at(y - 1.46), at(0.5), at(0.56), 20), {
        ...INK,
        lead: 3,
      })
      cut(ellipse(at(eye - 0.1), at(y - 1.72), 8), {
        colors: ["#fff4d8"],
        light: 0.9,
        unlit: 0.7,
        lead: 0,
      })
    } else {
      beam(
        cut,
        [
          eye - 1,
          y - 1.5,
          eye - 0.5,
          y - 1.1,
          eye + 0.4,
          y - 1.1,
          eye + 1,
          y - 1.6,
        ],
        [3, 9, 9, 3],
        INK,
      )
      for (const lash of [-0.5, 0, 0.5]) {
        beam(cut, [eye + lash, y - 1, eye + lash * 1.4, y - 0.55], 3.2, INK)
      }
    }
  }
  cut(cells(x - 0.55, y - 1.3, x + 0.55, y - 1.3, x, y + 0.5), {
    colors: ["#d08a4c"],
    light: 0.62,
    unlit: 0.5,
    shines: true,
    lead: 5,
  })
  // The wing that hangs, and the one that says so
  cut(
    cells(
      x - 3.3,
      y + 0.5,
      x - 4.7,
      y + 1.4,
      x - 5.1,
      y + 3.4,
      x - 4,
      15.9,
      x - 2.8,
      y + 2.6,
    ),
    { ...plume, colors: WING, cut: fan(at(x - 3.4), at(y - 1.5), 18) },
  )
  cut(
    cells(
      x + 4.9,
      y + 3.6,
      x + 5.1,
      y + 1.7,
      x + 3.2,
      y + 0.9,
      x + 1,
      y + 0.5,
      x + 0.34,
      y - 0.9,
      x - 0.3,
      y - 0.8,
      x - 0.2,
      y + 1.1,
      x - 0.5,
      y + 2.2,
      x + 0.7,
      y + 3.2,
      x + 2.8,
      y + 4,
    ),
    { ...plume, colors: WING, cut: fan(at(x + 6.4), at(y + 2.6), 14) },
  )
}

/** A cabinet of flat drawers, in which all other letters are asleep. */
const typeCase = (
  cut: Cutter,
  [left, top, right, foot]: readonly [number, number, number, number],
) => {
  slab(cut, [left, top, right, foot], {
    colors: ["#2c2648", "#322c50"],
    light: 0.34,
    lead: 6,
  })
  range(top + 0.45, foot - 0.7, 0.86).forEach((y, i) => {
    slab(cut, [left + 0.2, y, right - 0.2, y + 0.7], {
      colors: OAK,
      light: 0.42 + (i % 3) * 0.02,
      unlit: 0.66,
      cut: upright(170),
      lead: 4.4,
    })
    for (const x of range(left + 1, right - 0.6, 1.9)) {
      cut(ellipse(at(x), at(y + 0.36), 9, 7), {
        colors: BRASS,
        light: 0.5,
        unlit: 0.66,
        lead: 3,
      })
    }
  })
}

/** Great rolls of paper that wait for their word. */
const roll = (cut: Cutter, x: number, y: number, size: number) => {
  cut(ellipse(at(x), at(y), at(size), at(size), 36), {
    colors: PAPER,
    light: 0.44,
    unlit: 0.6,
    cut: (px, py) =>
      Math.floor(Math.hypot(px - at(x), py - at(y)) / (at(size) / 3.2)),
    lead: 5.5,
  })
  cut(ellipse(at(x), at(y), at(size * 0.2)), {
    colors: OAK,
    light: 0.4,
    lead: 4,
  })
}

/** Quiet, Please: a printing house, with its last sheet hung up from wall to wall. */
export const quietPlease: Character = {
  hues: {
    wall: ["#2f3560", "#363c68", "#2a3058", "#3c4270"],
    column: ["#4c5282", "#565c8c"],
    niche: ["#363c6c", "#3e4474"],
    deep: ["#1c1f3e", "#222546"],
  },
  stone: ["#383a5c", "#404266", "#323454", "#4a4c70"],
  window: null,
  shine: { x: at(OWL.x), y: at(OWL.y) },
  sun: { x: at(LAMP.x), y: -300 },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  hasLamps: false,
  back(cut) {
    slab(cut, [0, 0, 64, 17], {
      colors: ["#2f3560", "#363c68", "#2a3058"],
      light: 0.4,
      unlit: 0.62,
      cut: strips(0, 118),
      inner: 2.4,
    })
    // The sheet, and the picture on it that goes with the word
    slab(cut, [17.8, 0.6, 46.2, 16], {
      colors: PAPER,
      light: glow(OWL.x, OWL.y, 13, 0.16, 0.46),
      unlit: 0.44,
      shines: true,
      cut: fan(at(OWL.x), at(OWL.y), 22),
      lead: 6,
      inner: 3.4,
    })
    owl(cut)
    for (const x of [17.8, 45.9]) {
      slab(cut, [x, 0.4, x + 0.34, 16], {
        colors: BRASS,
        light: 0.42,
        cut: level(150),
      })
    }
    // Left: where the letters sleep, up to the ledges
    typeCase(cut, [8.4, 10, 13.6, 16])
    typeCase(cut, [2.2, 10, 3.6, 16])
    greatLadder(cut, [4, 0, 8, 16])
    for (const [left, right, row] of [
      [47, 51, 13],
      [51, 62, 10],
    ]) {
      for (const x of [left + 0.4, right - 0.4]) {
        beam(cut, [x, 0.6, x, row + 0.2], 3.4, {
          colors: BRASS,
          light: 0.4,
          lead: 3.4,
        })
      }
    }
    specimen(cut, 9.2, 5)
    // Right: paper on its rolls, and sheets hung up to dry
    for (const [x, y, size] of [
      [57.4, 14.7, 1.3],
      [60, 14.7, 1.3],
      [58.7, 12.5, 1.24],
    ]) {
      roll(cut, x, y, size)
    }
    specimen(cut, 49, 5)
    slab(cut, [46.6, 3.1, 63, 3.24], { colors: OAK, light: 0.4, lead: 3 })
    range(56.6, 61.4, 2.4).forEach((x, i) => {
      cut(
        cells(x, 3.2, x + 1.9, 3.2, x + 1.8, 6 + (i % 2) * 0.5, x + 0.1, 6.2),
        {
          colors: PAPER,
          light: 0.5,
          unlit: 0.56,
          cut: shards(90, i + 2),
          lead: 4.4,
        },
      )
    })
  },
}
