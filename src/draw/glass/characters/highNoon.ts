import { fan, shards } from "../cuts"
import { ellipse } from "../shapes"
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

const SUN = { x: 16, y: 9.4 }
const IRON = ["#34478c", "#3c5096", "#2e4080"]
const LEAF = ["#4a7c4c", "#568a54", "#3f6e46"]
const CLAY = ["#8a5c44", "#96664c", "#7c523e"]

/** They look up to it, whatever it does to them. */
const sunflower = (cut: Cutter, x: number, foot: number, high: number) => {
  const lean = Math.sign(SUN.x - x) * 0.5
  const top = foot - high
  beam(
    cut,
    [x, foot - 0.7, x - lean * 0.4, foot - high * 0.5, x + lean, top],
    [6, 5, 4],
    {
      colors: LEAF,
      light: 0.48,
    },
  )
  for (const side of [-1, 1]) {
    const y = foot - high * (side > 0 ? 0.4 : 0.55)
    cut(
      cells(
        x,
        y,
        x + side * 0.6,
        y - 0.6,
        x + side * 1.3,
        y - 0.3,
        x + side * 0.6,
        y + 0.1,
      ),
      {
        colors: LEAF,
        light: 0.5,
        lead: 3.6,
      },
    )
  }
  const petals = range(0, 21).flatMap((i) => {
    const turn = (i / 22) * Math.PI * 2
    const far = i % 2 ? 0.62 : 0.94
    return [x + lean + Math.cos(turn) * far, top + Math.sin(turn) * far]
  })
  cut(cells(...petals), {
    colors: ["#c89a3c", "#d4a648", "#bc8e34"],
    light: 0.56,
    unlit: 0.66,
    cut: fan(at(x + lean), at(top), 11),
    lead: 4.4,
  })
  cut(ellipse(at(x + lean), at(top), 24), {
    colors: ["#5c4034", "#66483a"],
    light: 0.46,
    cut: shards(16, 2),
    inner: 1.6,
    lead: 3.6,
  })
  cut(
    cells(
      x - 0.75,
      foot - 0.95,
      x + 0.75,
      foot - 0.95,
      x + 0.5,
      foot,
      x - 0.5,
      foot,
    ),
    { colors: CLAY, light: 0.5, cut: level(26), lead: 4.4 },
  )
}

/** Always Noon: a hothouse, and a sun that was asked to stay. */
export const highNoon: Character = {
  isOpenAir: true,
  shine: { x: at(SUN.x), y: at(SUN.y) },
  sun: { x: at(SUN.x), y: -120 },
  back(cut) {
    // Its panes are so clean that one sees the whole night through them.
    cut(ellipse(at(SUN.x), at(SUN.y), at(5.4), at(5.4), 44), {
      colors: ["#f0c06c", "#f8d084", "#e4b058", "#fcdc9c"],
      light: glow(SUN.x, SUN.y, 6, 0.6, 0.95),
      unlit: 0.4,
      shines: true,
      cut: fan(at(SUN.x), at(SUN.y), 18, [at(1.8), at(3.6)]),
      lead: 6,
    })
    // Ribs of iron, that meet under the ridge
    for (const x of [3, 9.5, 22.5, 29]) {
      const side = Math.sign(16 - x)
      const roof = 16 - Math.abs(16 - x)
      beam(cut, [x, 34, x, roof + 3, x + side * 1.4, roof], [10, 9, 7], {
        colors: IRON,
        light: 0.44,
        cut: level(150),
      })
    }
    for (const row of [14, 20.4, 27])
      slab(cut, [1, row, 31, row + 0.28], {
        colors: IRON,
        light: 0.4,
        cut: upright(160),
      })

    // In a row up each of its beds: the higher it is, the taller they are
    sunflower(cut, 24.6, 34, 3.6)
    sunflower(cut, 29.2, 34, 5)
    sunflower(cut, 13.2, 28, 3.4)
    sunflower(cut, 17, 28, 4.2)
    sunflower(cut, 1.8, 22, 4)
    sunflower(cut, 10.6, 25, 3)
    sunflower(cut, 20.4, 19, 3.2)
    sunflower(cut, 28.6, 16, 4.2)
  },
  front(cut) {
    // Beds of earth, with whatever comes up in them
    slab(cut, [1, 34 + UNDER_LIP, 31, 34.8], {
      colors: ["#584234", "#624a3a", "#4c3a30"],
      light: 0.44,
      cut: shards(44, 4),
      inner: 2,
    })
    slab(cut, [1, 34.8, 31, 35.1], {
      colors: IRON,
      light: 0.46,
      cut: upright(130),
    })
  },
}
