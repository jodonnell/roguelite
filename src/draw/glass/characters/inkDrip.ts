import { fan, strips } from "../cuts"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { body } from "./holding"
import { bookcase, greatLadder, pile } from "./library"
import { at, beam, cells, range } from "./tools"

const QUILL = ["#b8a888", "#c4b494", "#ac9c7e"]
const FEATHER = ["#7a9cb8", "#88a8c0", "#6c8eae", "#98b4c8"]
const GILT = ["#b08a44", "#bc964e"]
const INK = ["#2a2468", "#302a74", "#241f5c"]

/** The pen lies from its nib up to the wall: how high one walks on it, and how thick it is. */
const PEN = { nib: 8, end: 31, low: 28, thick: 2 }
const topAt = (x: number) => PEN.low - (x - PEN.nib)

/** Its feather, on both sides of the shaft. Nobody stands on it. */
const feather = (cut: Cutter, way: 1 | -1) => {
  const barbs = range(15, 30)
  const edge = barbs.flatMap((x, i) => {
    const wide = 4.4 * Math.sin(((i + 1) / (barbs.length + 1)) * Math.PI) ** 0.7
    return [x - way * wide * 0.7, topAt(x) + 1 - way * wide * 0.7]
  })
  cut(cells(15, topAt(15) + 1, ...edge, 30.6, topAt(30.6) + 1), {
    colors: FEATHER,
    light: way > 0 ? 0.44 : 0.36,
    unlit: 0.66,
    cut: strips(way > 0 ? 0.2 : 1.4, 46),
    lead: 6,
    inner: 2.4,
  })
}

/** One Good Line: a pen that is longer than the room, and a page under its nib. */
export const inkDrip: Character = {
  window: null,
  windowsAt: [{ x: 12, y: 9 }],
  sun: { x: at(8), y: -420 },
  hasNave: false,
  hasLamps: false,
  hasRoses: false,
  hasSlabs: false,
  back(cut) {
    bookcase(cut, [1, 21, 11, 26.4], [], 13)
    bookcase(cut, [21, 28, 31, 34], [], 37)
    pile(cut, [16, 31, 20, 34], 4)
    pile(cut, [2, 31, 7, 34], 2)
    greatLadder(cut, [22, 0, 26, 13])
    feather(cut, 1)
    feather(cut, -1)
    // What has dripped while nobody was there
    cut(ellipse(at(7.5), at(33.9), at(4), 15), {
      colors: INK,
      light: 0.5,
      cut: fan(at(7.5), at(33.9), 30),
      lead: 4,
    })
  },
  front(cut) {
    const { nib, end, low, thick } = PEN
    body(
      cut,
      cells(
        nib,
        low + 0.3,
        end,
        topAt(end) + 0.3,
        end,
        topAt(end) + thick,
        nib,
        low + thick,
      ),
      { colors: QUILL, light: 0.6, cut: strips(Math.PI / 4, 150) },
    )
    // Rings of brass, where a hand as large as a door would hold it
    for (const x of [9, 10.2, 13]) {
      beam(cut, [x, topAt(x) + 0.4, x, topAt(x) + thick - 0.1], 9, {
        colors: GILT,
        light: 0.66,
      })
    }
  },
}
