import { fan } from "../cuts"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { bookcase, greatLadder, pile } from "./library"
import { at, beam, cells, range, upright } from "./tools"

const GILT = ["#b08a48", "#bc9654", "#a47e40"]
const WOOD = ["#6a4c50", "#76565a", "#5e4448"]
/** What hangs over the way out. */
const SIGN = { x: 53, y: 22.6 }

/** The rail of a flight of the stair, from its first step down to its last. */
const banister = (cut: Cutter, from: number, to: number, top: number) => {
  for (const x of range(from + 0.5, to, 1.5)) {
    const y = top + x - from
    beam(cut, [x, y, x, y - 1.5], 5, { colors: WOOD, light: 0.34 })
  }
  beam(cut, [from, top - 1.5, to, top - 1.5 + to - from], 7, {
    colors: WOOD,
    light: 0.34,
  })
}

/** Its name in lamps, but for the one that nobody replaced. */
const sign = (cut: Cutter) => {
  const { x, y } = SIGN
  cut(ellipse(at(x), at(y), at(7), at(2.5), 40), {
    colors: GILT,
    light: 0.5,
    unlit: 0.62,
    cut: fan(at(x), at(y), 34),
    lead: 6,
  })
  cut(ellipse(at(x), at(y), at(6), at(1.8), 40), {
    colors: ["#34506e", "#3c5a7a"],
    light: 0.48,
    cut: upright(120),
    lead: 5,
  })
  for (const i of range(0, 17)) {
    const turn = (i / 18) * Math.PI * 2
    const isOut = i === 13
    const [aside, down] = [Math.cos(turn) * 6.5, Math.sin(turn) * 2.15]
    cut(ellipse(at(x + aside), at(y + down), 11), {
      colors: [isOut ? "#4a4058" : "#ffd888"],
      light: isOut ? 0.4 : 0.9,
      unlit: 0.4,
      shines: !isOut,
      lead: 3.6,
    })
  }
  // It points at the door.
  cut(
    cells(
      x - 3,
      y - 0.4,
      x + 1.6,
      y - 0.4,
      x + 1.6,
      y - 1.1,
      x + 3.6,
      y,
      x + 1.6,
      y + 1.1,
      x + 1.6,
      y + 0.4,
      x - 3,
      y + 0.4,
    ),
    { colors: ["#ffd888"], light: 0.8, unlit: 0.5, shines: true, lead: 5 },
  )
}

/** Kindly Move Along: a stair that goes through all of it, and a cloakroom under that. */
export const moveAlong: Character = {
  window: null,
  windowsAt: [{ x: 20, y: 8 }],
  sun: { x: at(20), y: -420 },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  back(cut) {
    banister(cut, 11, 26, 9)
    banister(cut, 34, 43, 24)
    bookcase(cut, [11, 27, 20, 33], [], 7)
    greatLadder(cut, [28, 24, 32, 33])
    bookcase(cut, [54, 27, 63, 33], [], 19)
    pile(cut, [49, 30, 53, 33], 3)
    sign(cut)
  },
}
