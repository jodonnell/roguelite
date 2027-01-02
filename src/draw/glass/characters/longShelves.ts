import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { block } from "./holding"
import { at, beam, board, cells } from "./joinery"
import { bookcase, greatLadder } from "./library"

const WOOD = { colors: ["#5c4058", "#664660", "#523a52", "#704e60"] }
const BRASS = { colors: ["#9c763a", "#aa8444", "#8e6a34"], light: 0.52 }
const FLOOR = 15

/** How high the vaults are at this place, as the picture of the room has it. */
const vaultAt = (x: number) =>
  1.2 + ((((x % 32) + 32) % 32) / 16 - 1) ** 2 * 4.5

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

/** Where the returns wait: cases to the ceiling, and a heap that nobody has sorted. */
const stacks = (cut: Cutter) => {
  for (const [left, right, seed] of [
    [33, 42, 3],
    [54, 63, 8],
  ])
    bookcase(cut, [left, 20.4, right, 25], [], seed)
  for (const [left, right, seed] of [
    [34, 41, 5],
    [55, 62, 2],
  ])
    bookcase(cut, [left, 30.6, right, 34], [], seed)
  greatLadder(cut, [46, 15.4, 50, 34])
  lamp(cut, 38, 19, 0.5)
  lamp(cut, 58, 19, 0.5)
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
  windowsAt: [{ x: 48, y: 8 }],
  shine: { x: at(48), y: at(9) },
  sun: { x: at(48), y: -420 },
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  hasRoses: false,
  back(cut) {
    stacks(cut)
    // Columns, on which the vaults come down
    for (const x of [32, 64]) {
      board(cut, [x - 0.55, 5, 1.1, 10], { ...WOOD, light: 0.42 })
      board(cut, [x - 0.8, 14.3, 1.6, 0.7], { ...BRASS, light: 0.46 })
    }
    for (const [left, right, seed] of [
      [6, 30, 21],
      [66, 90, 34],
    ])
      bookcase(cut, [left, 9, right, FLOOR], [], seed)
    for (const middle of [16, 80])
      greatLadder(cut, [middle - 2, 0, middle + 2, FLOOR])
    for (const x of [36, 60]) lamp(cut, x, vaultAt(x), 2)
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
      block(cut, [x, 14, 1, 1], { colors: ["#b0705c"] })
      board(cut, [x, 14, 1, 0.24], { ...BRASS, light: 0.9, unlit: 0.9 })
      cut(ellipse(at(x + 0.5), at(14.6), 17, 17, 16), { ...BRASS, light: 0.58 })
    }
  },
}
