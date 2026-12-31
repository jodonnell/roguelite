import type { Mood, Piece } from "@/src/draw/moods/mood"
import { CELL } from "@/src/sim/grid"
import type { Cells } from "./cells"
import { bricks, fan, strips } from "./cuts"
import { scatter } from "./noise"
import { post, rib } from "./ribs"
import { box, ellipse, limb } from "./shapes"
import type { Cutter } from "./sheet"

/*
 * What stands in the depth of a room, before its far wall: arches, stairs and
 * furniture. It is darker than what one can stand on, and has no gold.
 */

const LIGHT = 0.3
/** All of it goes on below the floor: from farther up, more of it is seen. */
const BELOW = 90

/** One piece of furniture on the floor. `size` is about how high it may be. */
type Furnish = (
  cut: Cutter,
  mood: Mood,
  x: number,
  y: number,
  size: number,
  seed: number,
) => void

const FURNITURE: Record<Piece, Furnish> = {
  shelf(cut, mood, x, y, size, seed) {
    const wide = 170
    const high = Math.min(330, size)
    cut(box(x - wide / 2, y - high, wide, high + BELOW), {
      colors: mood.prop,
      light: LIGHT,
      cut: bricks(200, 120),
      lead: 6,
    })
    const rows = Math.max(1, Math.floor(high / 92))
    const shelf = (high - 26) / rows
    for (let row = 0; row < rows; row += 1) {
      const bottom = y - high + 26 + (row + 1) * shelf - 12
      cut(box(x - wide / 2 + 14, bottom - shelf + 12, wide - 28, shelf - 12), {
        colors: mood.deep,
        light: 0.26,
        lead: 4,
      })
      let at = x - wide / 2 + 18
      while (at < x + wide / 2 - 34) {
        const key = Math.round(at) + row * 97
        const book = 15 + scatter(key, seed) * 15
        if (scatter(key, seed + 1) > 0.14) {
          const tall = shelf * (0.5 + scatter(seed, key) * 0.32)
          cut(box(at, bottom - tall, book, tall), {
            colors: mood.trinket,
            light: LIGHT * 0.95,
            lead: 3,
          })
        }
        at += book
      }
    }
    cut(
      [
        x - wide / 2 - 14,
        y - high,
        x - wide / 2,
        y - high - 24,
        x,
        y - high - 40,
        x + wide / 2,
        y - high - 24,
        x + wide / 2 + 14,
        y - high,
      ],
      {
        colors: mood.prop,
        light: LIGHT * 1.2,
        cut: fan(x, y, 60),
      },
    )
  },
  barrels(cut, mood, x, y, size, seed) {
    const cask = (at: number, bottom: number, reach: number) => {
      cut(ellipse(at, bottom - reach, reach, reach, 24), {
        colors: mood.prop,
        light: LIGHT * 1.1,
        cut: (px) => Math.floor((px - at) / (reach * 0.42) + 0.5),
        lead: 6,
      })
      cut(ellipse(at, bottom - reach, reach * 0.24, reach * 0.24, 12), {
        colors: mood.trinket,
        light: LIGHT * 1.2,
        lead: 4,
      })
    }
    const reach = 56 + scatter(seed, 3) * 12
    cut(box(x - reach * 2.2, y - 14, reach * 4.4, 14 + BELOW), {
      colors: mood.prop,
      light: LIGHT * 0.8,
      cut: strips(0, 80),
    })
    cask(x - reach * 1.04, y - 12, reach)
    cask(x + reach * 1.04, y - 12, reach)
    if (size > reach * 4) cask(x, y - 12 - reach * 1.72, reach)
  },
  table(cut, mood, x, y, _size, seed) {
    const wide = 220
    const top = y - 116
    for (const side of [-0.38, 0.38]) {
      cut(post(x + side * wide, top, y + BELOW, 26), {
        colors: mood.prop,
        light: LIGHT,
      })
    }
    // The cloth hangs down on one side.
    const way = scatter(seed, 5) < 0.5 ? -1 : 1
    cut(
      [
        x - wide * 0.56,
        top - 14,
        x + wide * 0.56,
        top - 14,
        x + wide * 0.56,
        top + 14,
        x + way * wide * 0.3,
        top + 62,
        x,
        top + 16,
        x - wide * 0.56,
        top + 12,
      ],
      {
        colors: mood.trinket,
        light: LIGHT * 1.05,
        cut: strips(0, 44),
      },
    )
    for (const [at, high, broad] of [
      [-0.3, 74, 24],
      [0.02, 44, 38],
      [0.32, 60, 20],
    ]) {
      const middle = x + at * wide
      cut(
        [
          middle - broad,
          top - 14,
          middle - broad * 1.15,
          top - 14 - high * 0.5,
          middle - broad * 0.4,
          top - 14 - high * 0.8,
          middle - broad * 0.5,
          top - 14 - high,
          middle + broad * 0.5,
          top - 14 - high,
          middle + broad * 0.4,
          top - 14 - high * 0.8,
          middle + broad * 1.15,
          top - 14 - high * 0.5,
          middle + broad,
          top - 14,
        ],
        {
          colors: mood.prop,
          light: LIGHT * 1.2,
          lead: 4.4,
        },
      )
    }
  },
  urn(cut, mood, x, y, size, seed) {
    const high = Math.min(170, size * 0.5)
    const plant = Math.min(size - high, 210)
    for (let i = 0; i < 5; i += 1) {
      const side = (i - 2) / 2
      const tip = y - high - plant * (1 - Math.abs(side) * 0.45)
      const bend = x + side * plant * 0.62 + (scatter(i, seed) - 0.5) * 30
      cut(
        limb(
          [
            x + side * 16,
            y - high + 6,
            x + side * plant * 0.3,
            y - high - plant * 0.5,
            bend,
            tip,
          ],
          [9, 17, 3],
        ),
        {
          colors: mood.niche,
          light: LIGHT * 1.15,
          cut: strips(Math.PI / 2, 74),
          lead: 4,
        },
      )
    }
    cut(
      [
        x - 40,
        y + BELOW,
        x - 30,
        y - 12,
        x - 62,
        y - high * 0.55,
        x - 46,
        y - high * 0.9,
        x - 56,
        y - high,
        x + 56,
        y - high,
        x + 46,
        y - high * 0.9,
        x + 62,
        y - high * 0.55,
        x + 30,
        y - 12,
        x + 40,
        y + BELOW,
      ],
      {
        colors: mood.prop,
        light: LIGHT * 1.15,
        cut: strips(Math.PI / 2, 46),
        lead: 6,
      },
    )
  },
  clock(cut, mood, x, y, size) {
    const high = Math.min(360, size)
    const face = y - high + 62
    cut(box(x - 40, face, 80, y - face + BELOW), {
      colors: mood.prop,
      light: LIGHT,
      cut: bricks(200, 110, 2),
      lead: 6,
    })
    cut(box(x - 20, face + 74, 40, Math.max(20, y - face - 130)), {
      colors: mood.deep,
      light: 0.28,
      lead: 4,
    })
    cut(limb([x, face + 60, x + 9, y - 96], [2.4]), {
      colors: mood.trinket,
      light: LIGHT,
      lead: 3,
    })
    cut(ellipse(x + 10, y - 90, 13, 13, 12), {
      colors: mood.trinket,
      light: LIGHT * 1.4,
      lead: 3.4,
    })
    cut(ellipse(x, face, 58, 58, 28), {
      colors: mood.prop,
      light: LIGHT * 1.25,
      lead: 6,
    })
    cut(ellipse(x, face, 42, 42, 24), {
      colors: mood.trinket,
      light: LIGHT * 1.3,
      cut: fan(x, face, 12, [15]),
      lead: 4,
      inner: 2,
    })
  },
  stairs(cut, mood, x, y, size, seed) {
    // A flight goes up out of sight, behind an arch.
    const way = scatter(seed, 9) < 0.5 ? -1 : 1
    const steps = Math.min(8, Math.floor(size / 38))
    for (let i = steps - 1; i >= 0; i -= 1) {
      const at = x + way * (i - steps / 2) * 40
      cut(box(at - 21, y - (i + 1) * 34, 42, (i + 1) * 34 + BELOW), {
        colors: mood.prop,
        light: LIGHT * (0.8 + i * 0.03),
        cut: bricks(300, 74, i),
        lead: 4.6,
      })
      cut(box(at - 24, y - (i + 1) * 34 - 4, 48, 9), {
        colors: mood.column,
        light: LIGHT,
        lead: 3.4,
      })
      if (i % 2) continue
      cut(post(at, y - (i + 1) * 34 - 72, y - (i + 1) * 34, 10), {
        colors: mood.prop,
        light: LIGHT,
        lead: 3.6,
      })
    }
    const first = x - way * (steps / 2) * 40
    const last = x + way * (steps / 2 - 1) * 40
    cut(limb([first, y - 34 - 74, last, y - steps * 34 - 74], [6]), {
      colors: mood.prop,
      light: LIGHT * 1.2,
      cut: strips(0, 90),
      lead: 4,
    })
  },
  statue(cut, mood, x, y, size, seed) {
    const high = Math.min(290, size)
    const base = y - 66
    cut(
      [
        x - 52,
        base,
        x + 52,
        base,
        x + 46,
        base + 18,
        x + 46,
        y + BELOW,
        x - 46,
        y + BELOW,
        x - 46,
        base + 18,
      ],
      {
        colors: mood.prop,
        light: LIGHT,
        cut: bricks(60, 50, seed),
        lead: 6,
      },
    )
    // An ancestor, who had a big head too.
    const head = base - high + 130
    cut([x - 42, base, x - 34, head + 40, x + 34, head + 40, x + 44, base], {
      colors: mood.column,
      light: LIGHT * 0.95,
      cut: strips(0.2, 34),
      lead: 5,
    })
    cut(limb([x + 46, base, x + 50, head - 10], [6]), {
      colors: mood.column,
      light: LIGHT,
      lead: 4,
    })
    cut(ellipse(x, head, 50, 46, 22), {
      colors: mood.column,
      light: LIGHT * 1.15,
      cut: fan(x, head + 70, 14),
      lead: 5,
    })
    const crowns = [
      [-44, -26, -48, -70, -20, -46, 0, -82, 20, -46, 48, -70, 44, -26],
      [-58, -22, -20, -44, 30, -104, 34, -48, 58, -22],
      [-46, -20, -30, -72, 30, -72, 46, -20],
    ]
    cut(
      crowns[Math.floor(scatter(seed, 12) * 3)].map(
        (v, i) => v + (i % 2 ? head : x),
      ),
      { colors: mood.trinket, light: LIGHT * 1.05, lead: 5 },
    )
  },
  candles(cut, mood, x, y, size, seed) {
    const high = Math.min(230, size * 0.7)
    cut(post(x, y - high, y + BELOW, 20), {
      colors: mood.prop,
      light: LIGHT,
      lead: 4.6,
    })
    cut(
      limb(
        [
          x - 78,
          y - high - 26,
          x - 66,
          y - high + 6,
          x,
          y - high + 26,
          x + 66,
          y - high + 6,
          x + 78,
          y - high - 26,
        ],
        [6, 7, 8, 7, 6],
      ),
      { colors: mood.prop, light: LIGHT * 1.15, cut: strips(0, 50), lead: 4 },
    )
    for (const [i, at] of [-78, 0, 78].entries()) {
      const long = 34 + scatter(i, seed) * 32
      const foot = y - high - (at ? 24 : 0)
      cut(box(x + at - 9, foot - long, 18, long), {
        colors: mood.trinket,
        light: LIGHT * 1.35,
        lead: 3.6,
      })
      cut(
        [
          x + at - 7,
          foot - long - 4,
          x + at,
          foot - long - 28,
          x + at + 7,
          foot - long - 4,
        ],
        { colors: ["#ffcf7a"], light: 0.62, unlit: 0.85, lead: 3 },
      )
    }
  },
}

type HallOptions = Readonly<{
  cut: Cutter
  mood: Mood
  seed: number
  cells: Cells
  /** Where a place of the room is on this sheet. */
  place: (x: number, y: number) => Readonly<{ x: number; y: number }>
  /** Whether something is there that must stay in sight. */
  isTaken: (x: number, y: number) => boolean
}>

/** Room between two pieces of furniture, in columns. */
const APART = 6
const LEAST_ROWS = 3
/** An arch wants a hall that is so high, and stands on so many columns. */
const ARCH_ROWS = 7
const ARCH_COLUMNS = 9

export const cutHall = (options: HallOptions) => {
  const { cut, mood, seed, cells, place, isTaken } = options
  const { at, isSolid, isStone, columns } = cells
  const openAbove = (column: number, row: number) => {
    let top = row - 1
    while (top >= 0 && at(column, top) === "empty") top -= 1
    return row - 1 - top
  }
  const stoneAbove = (column: number, row: number) => {
    let top = row - 1
    while (top >= 0 && !isStone(column, top)) top -= 1
    return row - 1 - top
  }
  const floors = cells.stretches(
    (column, row) =>
      row > 0 &&
      isSolid(column, row) &&
      at(column, row - 1) === "empty" &&
      column > 0 &&
      column < columns - 1,
  )
  for (const { from, to, row } of floors) {
    const count = Math.floor((to - from) / ARCH_COLUMNS)
    const wide = (to - from) / Math.max(1, count)
    for (let i = 0; i < count; i += 1) {
      const left = from + i * wide
      const rows = Math.min(
        ...Array.from({ length: Math.floor(wide) }, (_, n) =>
          stoneAbove(Math.floor(left) + n, row),
        ),
      )
      const feet = [left, left + wide].map((column) => column * CELL)
      const isInWay = feet.some((x) => isTaken(x, (row - rows / 2) * CELL))
      if (rows < ARCH_ROWS || isInWay) continue
      const a = place(left * CELL + 34, row * CELL)
      const b = place((left + wide) * CELL - 34, (row - rows) * CELL)
      const rise = Math.min((b.x - a.x) * 0.5, (a.y - b.y) * 0.5)
      const spring = b.y + 40 + rise
      const stone = { colors: mood.column, light: LIGHT * 0.86, lead: 5 }
      const isPointed = mood.outline === "lancet" || mood.outline === "flat"
      cut(rib(a.x, b.x, spring, rise, 17, isPointed), {
        ...stone,
        cut: fan((a.x + b.x) / 2, spring, 30),
      })
      for (const x of [a.x, b.x]) {
        cut(box(x - 23, spring, 46, a.y - spring + BELOW), {
          ...stone,
          cut: bricks(30, 74, x),
        })
        cut(
          [
            x - 40,
            spring - 20,
            x + 40,
            spring - 20,
            x + 25,
            spring + 22,
            x - 25,
            spring + 22,
          ],
          { ...stone, light: LIGHT * 1.15 },
        )
        cut(
          [
            x - 27,
            a.y - 46,
            x + 27,
            a.y - 46,
            x + 40,
            a.y + BELOW,
            x - 40,
            a.y + BELOW,
          ],
          { ...stone, light: LIGHT },
        )
      }
    }
  }
  for (const { from, to, row } of floors) {
    const count = Math.floor((to - from) / APART)
    for (let i = 0; i < count; i += 1) {
      const key = row * 41 + from * 7 + i
      const middle = from + ((i + 0.5) * (to - from)) / count
      const column = Math.floor(middle + (scatter(key, seed) - 0.5) * 2.4)
      const free = Math.min(
        ...[-1, 0, 1].map((aside) => openAbove(column + aside, row)),
      )
      const x = (column + 0.5) * CELL
      if (free < LEAST_ROWS || isTaken(x, (row - 1) * CELL)) continue
      const { furniture } = mood
      const piece =
        furniture[(key + Math.floor(scatter(seed, 31) * 4)) % furniture.length]
      const foot = place(x, row * CELL)
      FURNITURE[piece](cut, mood, foot.x, foot.y, free * CELL - 50, key + seed)
    }
  }
}
