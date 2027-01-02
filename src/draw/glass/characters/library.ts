import { scatter } from "../noise"
import type { Cutter } from "../sheet"
import { beam, cells, level, range, slab, upright } from "./tools"

/*
 * What the rooms full of books are furnished with. A platform is the top of a case or
 * one of its shelves, so nothing in them hangs in the air.
 */

export const OAK = ["#5c4634", "#664e38", "#523e30", "#6e553c"]
const DARK = ["#1f1a2c", "#262034"]
/** Bindings. None of them is red. */
const SPINES = [
  ["#3a6a70", "#427478"],
  ["#5e4c80", "#685688"],
  ["#48694c", "#527354"],
  ["#87693e", "#927346"],
  ["#3e5688", "#486090"],
  ["#74506c", "#7e5a74"],
]

type Box = readonly [left: number, top: number, right: number, bottom: number]

/** Books from one end to the other. Here and there one leans on the next. */
export const books = (
  cut: Cutter,
  [left, top, right, foot]: Box,
  seed: number,
  wide = 0.55,
) => {
  let x = left
  for (let book = 0; x < right - wide * 0.6; book += 1) {
    const width = Math.min(right - x, wide * (0.7 + scatter(book, seed) * 0.8))
    const high = (foot - top) * (0.66 + scatter(book * 3, seed + 1) * 0.3)
    const lean = scatter(book * 5, seed + 2) > 0.84 ? 0.22 : 0
    cut(
      cells(
        x + lean,
        foot - high,
        x + width + lean * 0.7,
        foot - high + lean * 0.2,
        x + width,
        foot,
        x,
        foot,
      ),
      {
        colors: SPINES[Math.floor(scatter(book + 1, seed + 3) * SPINES.length)],
        light: 0.42,
        unlit: 0.62,
        cut: (_, y) => {
          const part = (foot - y / 60) / high
          return part > 0.84 ? 0 : part > 0.74 ? 1 : part > 0.2 ? 2 : 3
        },
        inner: 2.2,
        lead: 3.6,
      },
    )
    x += width + lean
  }
}

/** A case of books. Its top and any of its shelves can be stood on. */
export const bookcase = (
  cut: Cutter,
  [left, top, right, foot]: Box,
  rows: readonly number[],
  seed: number,
) => {
  slab(cut, [left, top, right, foot], { colors: DARK, light: 0.32 })
  const floors = [top, ...rows, foot]
  floors.slice(1).forEach((floor, i) => {
    books(
      cut,
      [left + 0.35, floors[i] + 0.45, right - 0.35, floor - 0.02],
      seed + i * 7,
    )
    slab(cut, [left, floor - 0.02, right, floor + 0.3], {
      colors: OAK,
      cut: upright(90),
    })
  })
  slab(cut, [left - 0.1, top, right + 0.1, top + 0.42], {
    colors: OAK,
    cut: upright(110),
  })
  for (const x of [left, right - 0.34]) {
    slab(cut, [x, top + 0.42, x + 0.34, foot], { colors: OAK, cut: level(120) })
  }
}

/** Books lying on each other, with their pages to the front, up to where one stands. */
export const pile = (
  cut: Cutter,
  [left, top, right, foot]: Box,
  seed: number,
) => {
  const count = Math.max(1, Math.round((foot - top) / 0.62))
  const high = (foot - top) / count
  for (const i of range(0, count - 1)) {
    const y = top + i * high
    const aside = i === 0 ? 0 : (scatter(i, seed) - 0.5) * 0.9
    const ends = [left + aside * 0.8, right + aside * 0.5]
    const colors = SPINES[(seed + i * 2) % SPINES.length]
    slab(cut, [ends[0], y, ends[1], y + high], { colors, light: 0.5 })
    const [from, to] =
      i % 2 ? [ends[0], ends[1] - 0.4] : [ends[0] + 0.4, ends[1]]
    slab(cut, [from, y + high * 0.24, to, y + high * 0.78], {
      colors: ["#a89a80", "#b4a68a", "#9c8e76"],
      light: 0.48,
      cut: level(8),
      inner: 1.6,
      lead: 2.6,
    })
  }
}

/** A ladder that leans on a case. */
export const ladder = (
  cut: Cutter,
  [x, top, foot]: readonly [number, number, number],
) => {
  for (const aside of [0, 1]) {
    beam(cut, [x + aside, foot, x + aside, top], 5, { colors: OAK, lead: 3.4 })
  }
  for (const y of range(top + 0.5, foot - 0.3, 0.8)) {
    beam(cut, [x, y, x + 1, y], 4, { colors: OAK, lead: 3 })
  }
}

/**
 * A ladder as wide as a hero is tall, from the ceiling down. Wherever there is one, it is
 * the way up, and every third cell one stands on it.
 */
export const greatLadder = (cut: Cutter, [left, top, right, foot]: Box) => {
  for (const y of range(top + 0.75, foot - 0.4, 0.75)) {
    beam(cut, [left + 0.2, y, right - 0.2, y], 5, {
      colors: OAK,
      light: 0.42,
      lead: 3,
    })
  }
  for (const x of [left + 0.2, right - 0.2]) {
    beam(cut, [x, foot, x, top], 9, { colors: OAK, light: 0.56, lead: 5 })
  }
}
