import { bricks, fan, shards, strips } from "../cuts"
import { arch, box, ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, board, cells, waking } from "./joinery"

const WOOD = { colors: ["#6a5058", "#745a62", "#5e464e"] }
const PALE = ["#5a6088", "#646a92", "#50567e"]
const MOON = { x: at(52), y: at(8) }
const FLOOR = 34

/** It brought up the suppers, until somebody thought of the cannon. */
const hoist = (cut: Cutter) => {
  const wood = { colors: ["#6a5058", "#745a62"], light: 0.5, lead: 6 }
  const rope = { colors: ["#a08c70"], light: 0.48, lead: 4 }
  cut(box(at(36.92), at(12.6), at(0.16), at(6.6)), rope)
  for (const x of [34.3, 39.7]) {
    cut(cells([36.92, 19.1, 37.08, 19.1, x + 0.08, 22.1, x - 0.08, 22.1]), rope)
  }
  cut(ellipse(at(37), at(13.1), at(0.55), at(0.55), 16), {
    ...wood,
    cut: fan(at(37), at(13.1), 8),
  })
  cut(ellipse(at(37), at(19), at(0.26), at(0.26), 12), {
    colors: ["#8a86a8"],
    light: 0.52,
    lead: 5,
  })
  cut(box(at(34), at(22), at(6), at(0.5)), {
    ...wood,
    cut: strips(0, 62),
  })
  cut(cells([34.6, 22.5, 39.4, 22.5, 38.8, 22.9, 35.2, 22.9]), wood)
}

/** The bell for supper hangs on it. When it rang, one ducked. */
const post = (cut: Cutter) => {
  const wood = { colors: ["#6a5058", "#745a62"], light: 0.48, lead: 6 }
  cut(box(at(42.9), at(28.7), at(0.44), at(FLOOR - 28.7)), wood)
  cut(cells([42.9, 30.3, 41.9, 29.1, 42.2, 28.9, 43.1, 29.9]), wood)
  cut(box(at(41), at(28.6), at(2.7), at(0.42)), wood)
}

/** The town that lay between the two, and ducked. */
const town = (cut: Cutter) => {
  const houses = [
    [26, 3.4, 3.2],
    [30.2, 2.8, 4.4],
    [34, 3.6, 3],
    [38.6, 2.8, 5],
    [42.4, 3.4, 3.4],
    [51, 3, 4.2],
    [55, 2.6, 3],
  ] as const
  for (const [i, [x, w, h]] of houses.entries()) {
    const y = FLOOR - h
    cut(box(at(x), at(y), at(w), at(h)), {
      colors: ["#3d5298", "#455ba4", "#384c8e"],
      light: 0.4,
      unlit: 0.62,
      cut: bricks(84, 44, i),
      lead: 6,
      inner: 2.4,
    })
    // Each roof has been mended with a pot, a pan or a bath.
    cut(cells([x - 0.4, y + 0.1, x + w * 0.5, y - 1.9, x + w + 0.4, y + 0.1]), {
      colors: ["#34478c", "#3c5096", "#2e4080"],
      light: 0.42,
      unlit: 0.62,
      cut: strips(0, 26),
      lead: 6.5,
      inner: 2.4,
    })
    if (i % 2) {
      cut(ellipse(at(x + w * 0.68), at(y - 0.72), at(0.5), at(0.34), 14), {
        colors: ["#8a86a8"],
        light: 0.46,
        cut: fan(at(x + w * 0.68), at(y), 7),
        lead: 4.5,
      })
    }
    cut(arch(at(x + w / 2), at(y + 1.9), at(0.9), at(1.2)), {
      colors: ["#c89a4c", "#d4a858"],
      light: 0.62,
      unlit: 0.44,
      shines: true,
      cut: (u) => (u < at(x + w / 2) ? 0 : 1),
      lead: 5,
    })
  }
}

/** What one walked on in the left tower, when it still had a wall. */
const tower = (cut: Cutter) => {
  // Planks on beams, for the landing and for the trapdoor
  for (const x of [1.4, 4, 6.6]) board(cut, [x, 22.3, 0.5, 0.6], WOOD)
  board(cut, [1, 22, 7, 0.4], { ...WOOD, light: 0.54 })
  for (const x of [14.3, 18.2]) board(cut, [x, 12.3, 0.5, 0.6], WOOD)
  board(cut, [14, 12, 5, 0.4], { ...WOOD, light: 0.54 })
}

/** What fell off the right tower, piled up to climb on. */
const block = (cut: Cutter) => {
  for (const [x, y, w, h, i] of [
    [53, 31, 4, 1.5, 0],
    [53.2, 32.5, 1.9, 1.5, 1],
    [55.1, 32.5, 1.8, 1.5, 2],
  ]) {
    cut(cells([x, y, x + w, y, x + w - 0.08, y + h, x + 0.06, y + h]), {
      colors: PALE,
      light: 0.46,
      unlit: 0.64,
      cut: shards(74, i),
      lead: 6.5,
    })
  }
  // The flags are still up: a spoon on the one, a fork on the other.
  for (const [x, y, way] of [
    [2.8, 12, 1],
    [90.6, 12, -1],
  ]) {
    beam(cut, [x, y, x, y - 5.4], 0.16, WOOD)
    cut(
      cells([
        x,
        y - 5.3,
        x + way * 1.7,
        y - 5.1,
        x + way * 3.5,
        y - 5.3,
        x + way * 2.9,
        y - 4.4,
        x + way * 3.5,
        y - 3.6,
        x + way * 1.7,
        y - 3.5,
        x,
        y - 3.6,
      ]),
      {
        colors: way > 0 ? ["#4f8f98", "#5a9ca4"] : ["#8a6ab4", "#9676c0"],
        light: 0.52,
        unlit: 0.62,
        cut: strips(Math.PI / 2 - 0.2, 42),
        lead: 6,
      },
    )
    const middle = x + way * 1.5
    beam(cut, [middle - 0.6, y - 4.45, middle + 0.5, y - 4.45], 0.1, {
      colors: ["#e8e4cc"],
      light: 0.62,
    })
    if (way > 0) {
      cut(ellipse(at(middle - 0.62), at(y - 4.45), 16, 11, 12), {
        colors: ["#e8e4cc"],
        light: 0.62,
        lead: 3,
      })
    } else {
      for (const v of [-0.18, 0, 0.18]) {
        beam(
          cut,
          [middle + 0.4, y - 4.45 + v, middle + 0.86, y - 4.45 + v],
          0.07,
          { colors: ["#e8e4cc"], light: 0.62 },
        )
      }
    }
  }
}

export const twinTowers: Character = {
  isOpenAir: true,
  shine: MOON,
  sun: { x: at(56), y: -420 },
  back: waking((cut) => {
    town(cut)
    post(cut)
    hoist(cut)
    tower(cut)
    block(cut)
  }),
}
