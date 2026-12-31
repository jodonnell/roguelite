import { fan, strips } from "../cuts"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, cells, glow, level, range, slab, upright } from "./tools"

const FACE = { x: 17, y: 12.2 }
const WOOD = ["#6e4e40", "#7a584a", "#624438"]
const BRASS = ["#a5803c", "#b38c46", "#957234"]
const MOSS = ["#3f6a58", "#477462", "#375e50"]
const byFace = glow(FACE.x, FACE.y, 11, 0.24, 0.58)

const cog = (
  cut: Cutter,
  [x, y, size]: readonly [number, number, number],
  colors: readonly string[],
) => {
  const teeth = Math.round(size * 6)
  const rim = range(0, teeth * 4 - 1).flatMap((i) => {
    const turn = (i / (teeth * 4)) * Math.PI * 2
    const far = i % 4 < 2 ? size : size * 0.87
    return [at(x + Math.cos(turn) * far), at(y + Math.sin(turn) * far)]
  })
  cut(rim, {
    colors,
    light: 0.42,
    unlit: 0.62,
    cut: fan(at(x), at(y), 8, [at(size * 0.32), at(size * 0.66)]),
    lead: 5.4,
    inner: 2.8,
  })
}

/** A great leaf that somebody carved, as on every such clock. */
const leaf = (cut: Cutter, x: number, y: number, way: number, size = 1) =>
  cut(
    [
      0, 0, 1.4, -0.9, 3, -0.8, 4.6, 0.4, 3.4, 1.1, 3.6, 1.9, 2, 1.7, 1.5, 2.4,
      0.6, 1.4,
    ].map((value, i) => at(i % 2 ? y + value * size : x + way * value * size)),
    {
      colors: MOSS,
      light: 0.48,
      unlit: 0.62,
      isSoft: true,
      cut: fan(at(x), at(y), 14),
      lead: 5,
      inner: 2.6,
    },
  )

/** Four Jumps to Midnight: up through the inside of a clock that has lost its hands. */
export const cuckooStair: Character = {
  hues: {
    wall: ["#3c4a46", "#445450", "#34413e", "#4e5e58"],
    column: ["#5e6e64", "#68786e"],
    niche: ["#465852", "#50625c"],
    deep: ["#1f2a2a", "#253030"],
  },
  stone: ["#4a3a38", "#524240", "#403230", "#5c4a46"],
  window: null,
  shine: { x: at(FACE.x), y: at(FACE.y) },
  sun: { x: at(FACE.x + 4), y: -300 },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  boards: WOOD,
  back(cut) {
    slab(cut, [1, 1, 31, 33], {
      colors: ["#3a4844", "#42524e", "#323e3c", "#4a5a54"],
      light: byFace,
      unlit: 0.62,
      cut: strips(0, 118),
      inner: 2.6,
    })
    const { x, y } = FACE
    cut(ellipse(at(x), at(y), at(8.4), at(8.4), 48), {
      colors: BRASS,
      light: 0.46,
      unlit: 0.62,
      cut: fan(at(x), at(y), 24),
      lead: 7,
    })
    cut(ellipse(at(x), at(y), at(7.3), at(7.3), 48), {
      colors: ["#d8b070", "#e4c084", "#cca264", "#ecd09a"],
      light: 0.74,
      unlit: 0.34,
      shines: true,
      cut: fan(at(x), at(y), 12, [at(3), at(5.2)]),
      lead: 6,
      inner: 3,
    })
    // There are only four hours left on it.
    range(0, 3).forEach((i) => {
      const turn = (i / 4) * Math.PI * 2
      const [px, py] = [x + Math.sin(turn) * 6.2, y - Math.cos(turn) * 6.2]
      cut(cells(px, py - 0.75, px + 0.55, py, px, py + 0.75, px - 0.55, py), {
        colors: ["#4a3040"],
        light: 0.4,
        lead: 4,
      })
    })
    cut(ellipse(at(x), at(y), at(0.7)), {
      colors: ["#4a3040"],
      light: 0.4,
      lead: 5,
    })
    cog(cut, [7.4, 29.6, 2.9], BRASS)
    cog(cut, [13, 30.4, 2.4], ["#4e6a72", "#56747c"])
    cog(cut, [26.8, 24.2, 3], BRASS)
    cog(cut, [22.4, 25.6, 1.7], ["#4e6a72", "#56747c"])
    cog(cut, [4.2, 18.8, 2.3], ["#4e6a72", "#56747c"])
    // The pendulum has stopped to listen.
    beam(cut, [x, 20, x, 28.4], 6, { colors: BRASS, light: 0.46 })
    cut(ellipse(at(x), at(29.6), at(1.8)), {
      colors: BRASS,
      light: 0.56,
      unlit: 0.6,
      cut: fan(at(x + 0.4), at(29.2), 7, [at(0.8)]),
      lead: 6,
    })
    for (const [px, py, way, size] of [
      [1.2, 3.4, 1, 1.2],
      [1.2, 7, 1, 0.9],
      [30.8, 2.6, -1, 1.2],
      [30.8, 12.6, -1, 1],
    ]) {
      leaf(cut, px, py, way, size)
    }
    // Brackets of the same wood under all that one stands on
    for (const [left, right, row] of [
      [22, 28, 30],
      [2, 6, 24],
      [5, 9, 21],
      [24, 29, 18],
      [23, 27, 15],
      [2, 7, 12],
      [6, 10, 9],
      [14, 19, 6],
      [5, 10, 6],
    ]) {
      for (const [from, way] of [
        [left + 0.3, 1],
        [right - 0.3, -1],
      ]) {
        cut(
          cells(
            from,
            row + 0.5,
            from + way * 1.3,
            row + 0.5,
            from + way * 0.5,
            row + 0.95,
            from,
            row + 1.8,
          ),
          { colors: WOOD, light: 0.46, unlit: 0.7, isSoft: true, lead: 5 },
        )
      }
    }
  },
  front(cut) {
    for (const [left, right, row] of [
      [0, 21, 27],
      [11, 32, 21],
      [0, 21, 15],
      [12, 32, 9],
    ]) {
      slab(cut, [left, row + 0.3, right, row + 1], {
        colors: WOOD,
        light: 0.5,
        cut: upright(112),
      })
      range(left + 0.5, right - 0.5, 1).forEach((x) => {
        cut(cells(x - 0.42, row + 1, x + 0.42, row + 1, x, row + 1.42), {
          colors: BRASS,
          light: 0.46,
          lead: 4,
        })
      })
    }
    beam(cut, [1, 33.7, 31, 33.7], 5, { colors: BRASS, cut: level(20) })
  },
}
