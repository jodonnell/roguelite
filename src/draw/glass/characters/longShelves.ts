import { bricks, fan } from "../cuts"
import { box, ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, board, books, cells } from "./joinery"

const WOOD = { colors: ["#5c4058", "#664660", "#523a52", "#704e60"] }
const BRASS = { colors: ["#9c763a", "#aa8444", "#8e6a34"], light: 0.52 }
const SPINES = [
  "#46608c",
  "#6c4a80",
  "#8a4e5c",
  "#437870",
  "#8e6c46",
  "#5c5a8e",
  "#7c5a4a",
]
const FLOOR = 15
const VAULTS = [16, 48, 80]

/** How high the vaults are at this place, as the picture of the room has it. */
const vaultAt = (x: number) =>
  1.2 + ((((x % 32) + 32) % 32) / 16 - 1) ** 2 * 4.5

/** A window at the far end of each aisle: morning, noon and evening. */
const windows = [
  ["#c87a8a", "#d8908c", "#b86a88", "#e0a890"],
  ["#5a8cc8", "#6c9cd0", "#4c7cbc", "#8ab0d8"],
  ["#c8823c", "#d89448", "#b86e3c", "#8a5a8c"],
]

const vault = (cut: Cutter, middle: number, i: number) => {
  const x = at(middle)
  // An aisle that goes on and on, each arch inside of the last
  for (const [size, light] of [
    [13.6, 0.44],
    [11.2, 0.48],
    [8.8, 0.52],
  ]) {
    cut(ellipse(x, at(15), at(size), at(size * 0.98), 56), {
      colors: ["#3e3a76", "#46407e", "#38366e"],
      light,
      unlit: 0.9,
      cut: fan(x, at(15), 44),
      lead: 7,
    })
  }
  cut(ellipse(x, at(8.8), at(3.7), at(3.7), 40), {
    ...BRASS,
    light: 0.46,
    cut: fan(x, at(8.8), 22),
    lead: 6,
  })
  cut(ellipse(x, at(8.8), at(3.25), at(3.25), 40), {
    colors: windows[i],
    light: 0.8,
    unlit: 0.36,
    shines: true,
    cut: fan(x, at(8.8), 12, [at(0.8), at(2.2)]),
    lead: 5.5,
    inner: 3,
  })
  // An open book, as the seal of the house
  cut(
    cells([
      middle - 1.05,
      8.1,
      middle,
      8.5,
      middle + 1.05,
      8.1,
      middle + 1.05,
      9.3,
      middle,
      9.7,
      middle - 1.05,
      9.3,
    ]),
    {
      colors: ["#e8dcc0", "#dccfb0"],
      light: 0.88,
      unlit: 0.4,
      shines: true,
      cut: (px) => (px < x ? 0 : 1),
      lead: 5,
    },
  )
}

type Case = Readonly<{
  from: number
  to: number
  /** Where its shelves are. Those on which one stands are among them. */
  shelves: readonly number[]
  foot: number
}>

/** A bookcase from the floor up, with books on every shelf of it. */
const bookcase = (cut: Cutter, { from, to, shelves, foot }: Case) => {
  const top = Math.min(...shelves)
  board(cut, [from, top, to - from, foot - top], {
    colors: ["#2c2444", "#32284a"],
    light: 0.3,
  })
  for (const [i, y] of [...shelves, foot].entries()) {
    if (y === top) continue
    const over = [...shelves, foot].filter((one) => one < y)
    const room = y - Math.max(...over)
    // Some have been lent, and one shelf in a few is half empty.
    const gap = (i * 5 + from) % 3 === 0 ? 1.4 : 0.3
    books(
      cut,
      [from + 0.4, to - gap, y],
      Math.min(1.9, room - 0.6),
      SPINES,
      0.38,
    )
  }
  for (const x of [from, to - 0.36]) {
    board(cut, [x, top, 0.36, foot - top], { ...WOOD, light: 0.44 })
  }
  for (const y of shelves) {
    board(cut, [from, y, to - from, 0.36], {
      ...WOOD,
      light: 0.54,
      unlit: 0.98,
    })
  }
}

const CASES: readonly Case[] = [
  { from: 12, to: 21, shelves: [8, 11, 13.1], foot: FLOOR },
  { from: 24, to: 29, shelves: [9, 12], foot: FLOOR },
  { from: 67, to: 72, shelves: [9, 12], foot: FLOOR },
  { from: 75, to: 84, shelves: [8, 11, 13.1], foot: FLOOR },
  { from: 35, to: 41, shelves: [25, 28, 31], foot: 34 },
  { from: 55, to: 61, shelves: [25, 28, 31], foot: 34 },
]

const lamp = (cut: Cutter, x: number, top: number, long: number) => {
  beam(cut, [x, top, x, top + long], 0.09, BRASS)
  cut(
    cells([
      x - 0.9,
      top + long + 0.5,
      x - 0.45,
      top + long - 0.1,
      x + 0.45,
      top + long - 0.1,
      x + 0.9,
      top + long + 0.5,
    ]),
    {
      colors: ["#3c9a78", "#48a886"],
      light: 0.72,
      unlit: 0.7,
      shines: true,
      cut: (px) => Math.floor((px - at(x) + 90) / 36),
      lead: 5,
    },
  )
  cut(ellipse(at(x), at(top + long + 0.5), 26, 13, 14), {
    colors: ["#f4e0a4"],
    light: 0.95,
    unlit: 0.7,
    shines: true,
    lead: 4,
  })
}

/** The rails go over a hole on a tower of beams, and its boards are the way down. */
const trestle = (cut: Cutter) => {
  board(cut, [42, 15.3, 12, 0.36], { ...WOOD, light: 0.54, unlit: 0.98 })
  for (const way of [-1, 1]) {
    const x = (v: number) => 48 + way * v
    // Two posts to a side, from the floor of the stacks to the rails
    for (const v of [5, 2]) {
      beam(cut, [x(v), 34, x(v), 15.5], 0.42, { ...WOOD, light: 0.46 })
    }
    for (const y of [17, 25, 30]) {
      beam(cut, [x(5), y + 4, x(2), y], 0.24, { ...WOOD, light: 0.36 })
    }
    beam(cut, [x(5), 24.4, x(7.6), 22.3], 0.28, { ...WOOD, light: 0.42 })
    beam(cut, [x(2.4), 33.6, x(4.6), 30.4], 0.24, { ...WOOD, light: 0.36 })
    const [from, to] = way < 0 ? [40, 45] : [51, 56]
    board(cut, [from, 22, to - from, 0.4], {
      ...WOOD,
      light: 0.56,
      unlit: 0.98,
    })
    const [low, high] = way < 0 ? [43, 46] : [50, 53]
    board(cut, [low, 19, high - low, 0.4], {
      ...WOOD,
      light: 0.56,
      unlit: 0.98,
    })
  }
  board(cut, [46, 17, 4, 0.4], { ...WOOD, light: 0.56, unlit: 0.98 })
}

/** A gallery round the top of the wall, with a box on it to reach the hatch from. */
const gallery = (cut: Cutter, middle: number) => {
  for (const x of [middle - 5.4, middle + 5.4]) {
    const way = x < middle ? 1 : -1
    cut(cells([x - way * 0.6, 5.3, x + way * 1.4, 5.3, x - way * 0.6, 7.4]), {
      ...BRASS,
      light: 0.42,
      cut: fan(at(x - way * 0.6), at(5.3), 20),
      lead: 5,
    })
  }
  for (let x = middle - 5.6; x < middle + 5.8; x += 0.8) {
    if (Math.abs(x - middle) < 2.3) continue
    board(cut, [x, 3.9, 0.14, 1.1], { ...BRASS, light: 0.44 })
  }
  board(cut, [middle - 6, 3.75, 3.6, 0.2], BRASS)
  board(cut, [middle + 2.4, 3.75, 3.6, 0.2], BRASS)
  board(cut, [middle - 6, 5, 12, 0.42], { ...WOOD, light: 0.56, unlit: 0.98 })
  board(cut, [middle - 2, 4, 4, 1], { colors: ["#4c6a7a"], light: 0.44 })
  board(cut, [middle - 2, 4, 4, 0.28], BRASS)
}

const stacks = (cut: Cutter) => {
  cut(box(at(32), at(15), at(32), at(19.5)), {
    colors: ["#38366c", "#3e3a74", "#343266"],
    light: 0.46,
    unlit: 0.92,
    cut: bricks(126, 62, 6),
    inner: 2.6,
  })
  // Shelves that nobody gets to: the wall behind is all books.
  for (const [i, y] of [22.4, 24.9, 27.4, 29.9, 32.4].entries()) {
    board(cut, [42.4, y, 11.2, 0.24], { ...WOOD, light: 0.34 })
    const wide = 5.2 - (i % 2) * 0.8
    books(cut, [42.6, 42.6 + wide, y], 1.7, SPINES, 0.32)
    books(cut, [53.4 - wide, 53.3, y], 1.7, SPINES, 0.32)
  }
  // The returns that never got back: a heap, with a note on it
  let i = 0
  for (const [y, count] of [
    [34, 5],
    [33.45, 4],
    [32.9, 3],
    [32.35, 2],
  ]) {
    for (let n = 0; n < count; n += 1) {
      i += 1
      const x = 48 + (n - count / 2) * 1.5 + ((i * 3) % 5) * 0.06
      board(cut, [x, y - 0.52, 1.44, 0.48], {
        colors: [SPINES[i % SPINES.length]],
        light: 0.5,
      })
    }
  }
  cut(cells([47.5, 31.8, 47.7, 30.9, 48.6, 31, 48.5, 31.85]), {
    colors: ["#c8bc9c"],
    light: 0.56,
    lead: 4,
  })
  lamp(cut, 38, 20, 1.6)
  lamp(cut, 58, 20, 1.6)
}

export const longShelves: Character = {
  hues: {
    wall: ["#2c2a58", "#322e60", "#282a54", "#383264"],
    column: ["#54487c"],
    niche: ["#3c3a74"],
    deep: ["#1c1c42", "#222046"],
  },
  stone: ["#4a3c60", "#524268", "#42385a", "#5c486c"],
  window: null,
  shine: { x: at(48), y: at(9) },
  sun: { x: at(48), y: -420 },
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  hasRoses: false,
  back(cut) {
    cut(box(0, 0, at(96), at(15)), {
      colors: ["#2c2a58", "#322e60", "#282a54", "#383264"],
      light: 0.44,
      unlit: 0.92,
      cut: bricks(140, 74, 3),
      inner: 2.6,
    })
    for (const [i, middle] of VAULTS.entries()) vault(cut, middle, i)
    stacks(cut)
    trestle(cut)
    // Columns, on which the vaults come down
    for (const x of [32, 64]) {
      board(cut, [x - 0.55, 5, 1.1, 10], { ...WOOD, light: 0.42 })
      board(cut, [x - 0.8, 14.3, 1.6, 0.7], { ...BRASS, light: 0.46 })
    }
    for (const one of CASES) bookcase(cut, one)
    for (const middle of [16, 80]) gallery(cut, middle)
    for (const x of [6, 36, 60, 89]) lamp(cut, x, vaultAt(x), 2)
  },
  front(cut) {
    // Ribs of the vaults, and the columns that they come down on
    for (const x of [32, 64]) {
      board(cut, [x - 0.7, vaultAt(0) - 0.2, 1.4, 0.7], {
        ...BRASS,
        light: 0.5,
      })
    }
    // The rails, on sleepers, and what stops the trolley at their ends
    for (let x = 4.4; x < 92; x += 1.5) {
      if (x > 41.6 && x < 54) continue
      board(cut, [x, 15.24, 0.8, 0.3], { ...WOOD, light: 0.46 })
    }
    board(cut, [4, 15, 88, 0.22], { ...BRASS, light: 0.6, unlit: 1 })
    for (const x of [3, 92]) {
      board(cut, [x, 14, 1, 1], { colors: ["#7c4a50"], light: 0.5 })
      board(cut, [x, 14, 1, 0.24], BRASS)
      cut(ellipse(at(x + 0.5), at(14.6), 17, 17, 16), { ...BRASS, light: 0.58 })
    }
  },
}
