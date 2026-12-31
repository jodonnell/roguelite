import { fan, shards, strips } from "../cuts"
import { scatter } from "../noise"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, cells, glow, range, slab, upright } from "./tools"

const HOLE = { x: 31.5, y: 11.5 }
const WICKER = ["#6a5144", "#755b4c", "#5f483c", "#80654f"]
const HORN = ["#a08a5c", "#ac9668", "#947e52"]
const byHole = glow(HOLE.x, HOLE.y, 17, 0.26, 0.56)

/** A ball of wool. Its thread goes round it three ways. */
const ball = (
  cut: Cutter,
  [x, y, r]: readonly [number, number, number],
  colors: readonly string[],
  light = 0.46,
) => {
  cut(ellipse(at(x), at(y), at(r), at(r), 36), {
    colors,
    light,
    unlit: 0.64,
    cut: (px, py) => {
      const [a, b] = [px - at(x), py - at(y)]
      const way = a * 0.5 + b > at(r) * 0.3 ? 0 : a - b * 0.6 > 0 ? 1 : 2
      const turn = [1.2, 2.3, 0.35][way]
      const band = (a * Math.cos(turn) + b * Math.sin(turn)) / 30
      return way * 500 + Math.floor(band) + 200
    },
    lead: 6,
    inner: 2.4,
  })
}

const button = (
  cut: Cutter,
  x: number,
  y: number,
  r: number,
  color: string,
) => {
  cut(ellipse(at(x), at(y), at(r)), {
    colors: [color],
    light: 0.5,
    unlit: 0.64,
    cut: fan(at(x), at(y), 1, [at(r * 0.72)]),
    lead: 5,
  })
  for (const [a, b] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ]) {
    cut(ellipse(at(x + a * r * 0.24), at(y + b * r * 0.24), at(r * 0.13)), {
      colors: ["#241a30"],
      light: 0.36,
      lead: 2.4,
    })
  }
}

/**
 * The hole. The evening comes in by it, and half of it is darned already: threads go
 * up and down, and those that go across have only begun.
 */
const hole = (cut: Cutter) => {
  const { x, y } = HOLE
  const edge = (far: number, rough: number) =>
    range(0, 21).flatMap((i) => {
      const turn = (i / 22) * Math.PI * 2
      const out = far + (scatter(i, 4) - 0.5) * rough
      return [at(x + Math.cos(turn) * out * 1.05), at(y + Math.sin(turn) * out)]
    })
  cut(edge(7.3, 1), {
    colors: ["#7a5c8a", "#86689a", "#6e5280"],
    light: 0.46,
    unlit: 0.62,
    isSoft: true,
    cut: fan(at(x), at(y), 30),
    lead: 6,
  })
  cut(edge(6, 1.5), {
    colors: ["#e09a6a", "#e8aa7a", "#d0826a", "#f0bc8a", "#b87a96"],
    light: glow(x, y + 2, 5, 0.66, 0.95),
    unlit: 0.36,
    shines: true,
    isSoft: true,
    cut: shards(124, 9),
    lead: 6,
  })
  const thread = {
    colors: ["#d0b8d8"],
    light: 0.6,
    unlit: 0.6,
    lead: 3,
  }
  range(-5, 5).forEach((i) => {
    const high = Math.sqrt(37 - i * i) - 0.3
    beam(cut, [x + i, y - high, x + i, y + high], 3.4, thread)
  })
  range(0, 4).forEach((i) => {
    const down = 5 - i
    const wide = Math.sqrt(37 - down * down) - 0.3
    range(-5, 4).forEach((n) => {
      if (Math.abs(n + 0.5) > wide || (n + i) % 2) return
      beam(cut, [x + n - 0.4, y + down, x + n + 1.4, y + down], 4, thread)
    })
  })
}

/** The Mending That Never Ends: at the bottom of a basket, with all that is still to do. */
export const mendingRoom: Character = {
  hues: {
    wall: ["#4c3f4e", "#554758", "#433744", "#5f5062"],
    column: ["#6c5c6c", "#766676"],
    niche: ["#564858", "#605262"],
    deep: ["#2a2130", "#302636"],
  },
  stone: ["#54424c", "#5c4a54", "#4a3a44", "#665460"],
  window: null,
  shine: { x: at(HOLE.x), y: at(HOLE.y) },
  sun: { x: at(HOLE.x), y: -300 },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  boards: HORN,
  back(cut) {
    // Wicker, over and under
    slab(cut, [0, 0, 64, 34], {
      colors: ["#4a3e4a", "#544654", "#403640", "#5c4e58"],
      light: byHole,
      unlit: 0.62,
      cut: (x, y) => {
        const [a, b] = [Math.floor(x / 150), Math.floor(y / 48)]
        const shift = (a + b) % 2 ? 24 : 0
        return a * 400 + Math.floor((y + shift) / 48)
      },
      inner: 2.6,
    })
    hole(cut)
    ball(cut, [6.4, 7.6, 3.9], ["#3f6a78", "#477684", "#375e6c"])
    ball(cut, [45, 27.4, 4.6], ["#5a7a52", "#66865c", "#4e6e48"])
    ball(cut, [5, 22, 3], ["#8a6a3c", "#967646", "#7e6034"])
    ball(cut, [49, 5.4, 3], ["#6a5290", "#745c9a", "#604884"])
    ball(cut, [35.6, 30.6, 2.4], ["#8a5a78", "#966484", "#7e506c"])
    button(cut, 13.5, 28.4, 1.7, "#4e7a80")
    button(cut, 53.4, 29.6, 1.5, "#a08048")
    button(cut, 32, 22, 1.4, "#7a5a94")
    button(cut, 15.6, 4.6, 1.4, "#a08048")
    // Stitches that hold up the ledges, from one button to the next
    for (const [left, right, row] of [
      [10, 15, 30],
      [9, 14, 27],
      [10, 15, 24],
      [9, 15, 20],
      [30, 35, 30],
      [32, 37, 27],
      [30, 35, 24],
      [39, 43, 30],
      [45, 50, 30],
      [51, 55, 27],
      [52, 56, 24],
      [30, 35, 18],
      [32, 36, 15],
      [51, 55, 21],
      [52, 56, 18],
      [51, 55, 15],
      [52, 56, 12],
      [23, 27, 16],
      [9, 15, 17],
      [25, 30, 13],
      [24, 29, 10],
      [31, 35, 9],
      [37, 42, 8],
      [45, 50, 9],
    ]) {
      const middle = (left + right) / 2
      cut(
        cells(
          left,
          row + 0.55,
          right,
          row + 0.55,
          right - 0.4,
          row + 0.95,
          middle,
          row + 1.25,
          left + 0.4,
          row + 0.95,
        ),
        {
          colors: HORN,
          light: 0.46,
          unlit: 0.68,
          isSoft: true,
          cut: upright(54),
          lead: 5,
        },
      )
      for (const x of [left + 0.5, right - 0.5]) {
        beam(cut, [x, row - 1.6, x, row + 0.4], 2.6, {
          colors: ["#d0b8d8"],
          light: 0.46,
          lead: 2.8,
        })
      }
    }
  },
  front(cut) {
    // What fills the basket: a darning egg, folded cloth and a card of ribbon
    const cloth = (
      [left, top, right, foot]: readonly [number, number, number, number],
      colors: readonly (readonly string[])[],
    ) => {
      const rows = Math.round((foot - top) / 1.5)
      const high = (foot - top) / rows
      range(0, rows - 1).forEach((row) => {
        const y = top + row * high
        const inset = scatter(row, left) * 0.3
        slab(cut, [left + 0.1 + inset, y, right - 0.1 - inset / 2, y + high], {
          colors: colors[row % colors.length],
          light: 0.44,
          unlit: 0.7,
          cut: strips(0.12, 160),
          lead: 5.4,
          inner: 2,
        })
        cut(
          ellipse(
            at(row % 2 ? left + 0.5 : right - 0.5),
            at(y + high / 2),
            at(0.34),
            at(high * 0.42),
          ),
          { colors: ["#c0a070"], light: 0.48, lead: 4 },
        )
      })
    }
    const LINENS = [
      ["#7a6a92", "#84749c"],
      ["#4c7078", "#567a82"],
      ["#94784c", "#9e8256"],
      ["#5c5488", "#665e92"],
    ]
    cloth([17, 20.3, 29, 30], LINENS)
    cloth([37, 21.3, 51, 24], LINENS.slice(1))
    cloth([37, 12.3, 51, 15], LINENS.slice(2))
    range(0, 30).forEach((i) => {
      const x = 1 + i * 2.1
      beam(cut, [x, 33.7, x + 1.2, 33.7], 4, {
        colors: ["#d0b8d8"],
        light: 0.5,
        lead: 3,
      })
    })
    slab(cut, [9.1, 8.3, 22.9, 9.9], { colors: WICKER, cut: upright(60) })
  },
}
