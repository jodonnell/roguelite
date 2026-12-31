import type { Mood } from "@/src/draw/moods/mood"
import { CELL } from "@/src/sim/grid"
import type { Cells } from "./cells"
import { bricks, fan, strips } from "./cuts"
import { cutSlimEdge } from "./edges"
import { type Footing, HOLD_INSET } from "./footing"
import { ledges } from "./ledges"
import { scatter } from "./noise"
import { post, rib } from "./ribs"
import { receding } from "./recede"
import { box, ellipse, limb } from "./shapes"
import type { Cutter } from "./sheet"
import { OVERHANG } from "./stone"

/*
 * Platforms are things: shelves, tables, balconies, beams on ropes. The slim
 * edge on top is what holds, with a front board right under it. All else is darker,
 * and lies behind the hero.
 */

/** What holds a platform is lit so much, and what is under its edge. */
const PROP = { light: 0.38, unlit: 0.68 }
const DECK = { light: 0.92, unlit: 0.94, lead: 7 }

type DeckOptions = Readonly<{
  cut: Cutter
  mood: Mood
  seed: number
  footing: Footing
  cells: Cells
  /** What the room calls it, if it has a word for it: see `ledges`. */
  word: string | undefined
  /** A great thing behind it holds it, and is to be seen. */
  isOnGreat: boolean
  /** If not, the room shows itself what it is and what holds it. */
  hasSlabs: boolean
}>
type Place = Readonly<{
  left: number
  right: number
  y: number
  chance: number
}>

/** A row of things that stand on a board, up to a height. */
const cutGoods = (
  cut: Cutter,
  mood: Mood,
  left: number,
  right: number,
  y: number,
  high: number,
  seed: number,
) => {
  let at = left
  while (at < right - 12) {
    const key = Math.round(at * 3 + y)
    const wide = Math.min(right - at, 14 + scatter(key, seed) * 18)
    const tall = high * (0.55 + 0.42 * scatter(seed, key))
    if (scatter(key, seed + 2) > 0.12) {
      cut(box(at, y - tall, wide, tall), {
        ...PROP,
        colors: mood.trinket,
        cut: (_, py) => (py < y - tall * 0.72 ? 0 : 1),
        lead: 3.4,
        inner: 2,
      })
    }
    at += wide
  }
}

/** Something that stands on the floor: a case of shelves, a table, a crate. */
const cutStandUnder = (
  { cut, mood, seed, footing }: DeckOptions,
  { left, right, y, chance }: Place,
) => {
  const foot = footing.anchors[0].y
  const high = foot - y
  const wide = right - left
  const has = (piece: Mood["furniture"][number]) =>
    mood.furniture.includes(piece)
  if (high <= CELL * 2 && (has("barrels") || has("urn")) && chance < 0.6) {
    // Crates, side by side
    const count = Math.max(1, Math.round(wide / 128))
    for (let i = 0; i < count; i += 1) {
      const from = left + 8 + (i * (wide - 16)) / count
      const to = left + 8 + ((i + 1) * (wide - 16)) / count - 4
      cut(box(from, y + 16, to - from, high - 14), {
        ...PROP,
        colors: mood.prop,
        cut: strips(Math.PI / 2, 38),
        lead: 6,
      })
      cut(limb([from + 8, y + 30, to - 8, foot - 8], [8]), {
        ...PROP,
        colors: mood.prop,
        light: 0.46,
        lead: 4,
      })
      for (const x of [from + 9, to - 9])
        cut(box(x - 8, y + 16, 16, high - 14), {
          ...PROP,
          colors: mood.prop,
          light: 0.44,
          lead: 4,
        })
    }
    return
  }
  if (high <= CELL * 2 || chance < 0.28) {
    // A table, with a cloth that is too short
    for (const x of [left + 26, right - 26])
      cut(post(x, y + 14, foot, 24), { ...PROP, colors: mood.prop })
    if (high > CELL)
      cut(box(left + 26, foot - 34, wide - 52, 12), {
        ...PROP,
        colors: mood.prop,
        cut: strips(0, 90),
        lead: 4,
      })
    const flaps = Math.max(2, Math.round(wide / 58))
    const cloth = [left - 2, y + 12]
    for (let i = 0; i < flaps; i += 1) {
      const x = left + ((i + 0.5) * wide) / flaps
      cloth.push(x - wide / flaps / 2, y + 28, x, y + 56)
    }
    cut([...cloth, right, y + 28, right + 2, y + 12], {
      ...DECK,
      colors: mood.trinket,
      light: 0.44,
      cut: strips(0, wide / flaps / 2),
    })
    return
  }
  // A case of shelves
  cut(box(left + 4, y + 14, wide - 8, high - 14), {
    ...PROP,
    colors: mood.prop,
    cut: bricks(220, 130),
    lead: 6,
  })
  const rows = Math.max(1, Math.round((high - 30) / 84))
  const shelf = (high - 34) / rows
  const cases = Math.max(1, Math.round(wide / 170))
  for (let row = 0; row < rows; row += 1) {
    for (let i = 0; i < cases; i += 1) {
      const from = left + 16 + (i * (wide - 24)) / cases
      const to = left + 8 + ((i + 1) * (wide - 24)) / cases
      const bottom = y + 26 + (row + 1) * shelf - 10
      cut(box(from, bottom - shelf + 12, to - from, shelf - 12), {
        ...PROP,
        colors: mood.deep,
        light: 0.34,
        lead: 4,
      })
      cutGoods(
        cut,
        mood,
        from + 5,
        to - 4,
        bottom,
        shelf - 20,
        seed + row * 7 + i,
      )
    }
  }
}

const cutStand = (options: DeckOptions, place: Place) => {
  cutStandUnder(options, place)
  const { left, right, y } = place
  options.cut(box(left, y + 14, right - left, 15), {
    ...DECK,
    colors: options.mood.deck,
    cut: strips(0, 74),
  })
}

/** Pillars down to the ground, with arches between them. */
const cutPillars = (
  { cut, mood, footing }: DeckOptions,
  { left, right, y }: Place,
) => {
  const { anchors } = footing
  const stone = { ...PROP, colors: mood.prop }
  for (const [i, { x, y: foot }] of anchors.entries()) {
    if (i > 0) {
      const from = anchors[i - 1].x
      const rise = Math.min(
        (x - from) * 0.42,
        (Math.min(foot, anchors[i - 1].y) - y) * 0.4,
        96,
      )
      cut(rib(from, x, y + 24 + rise, rise, 10, mood.outline === "lancet"), {
        ...stone,
        light: 0.42,
        cut: strips(0, 48),
        lead: 4.6,
      })
    }
  }
  for (const { x, y: foot } of anchors) {
    cut([x - 15, y + 40, x + 15, y + 40, x + 18, foot, x - 18, foot], {
      ...stone,
      cut: bricks(300, 72, Math.round(x)),
    })
    cut([x - 27, foot - 26, x + 27, foot - 26, x + 34, foot, x - 34, foot], {
      ...stone,
      light: 0.44,
    })
    cut([x - 36, y + 14, x + 36, y + 14, x + 20, y + 48, x - 20, y + 48], {
      ...stone,
      light: 0.5,
    })
  }
  cut(box(left + 6, y + 14, right - left - 12, 15), {
    ...DECK,
    colors: mood.deck,
    cut: strips(0, 62),
  })
}

/** Curled arms from the wall. */
const cutArms = (
  { cut, mood, seed, footing }: DeckOptions,
  { left, right, y, chance }: Place,
) => {
  const wall = footing.anchors[0].x
  const way = wall <= left + 1 ? 1 : -1
  const wide = right - left
  const long = Math.min(wide * 0.86, 190)
  const down = Math.min(150, long * 0.86)
  const iron = { ...PROP, colors: mood.prop, light: 0.46 }
  cut(box(wall - (way < 0 ? 16 : 0), y + 10, 16, down + 24), {
    ...iron,
    cut: strips(Math.PI / 2, 60),
  })
  cut(
    limb(
      [
        wall + way * 8,
        y + down + 14,
        wall + way * long * 0.36,
        y + down * 0.74,
        wall + way * long * 0.76,
        y + down * 0.36,
        wall + way * long,
        y + 20,
      ],
      [10, 11, 10, 8],
    ),
    { ...iron, cut: strips(0.8, 44) },
  )
  cut(ellipse(wall + way * long * 0.36, y + down * 0.38, 19, 19, 18), {
    ...iron,
    lead: 5,
  })
  cut(ellipse(wall + way * long * 0.36, y + down * 0.38, 8, 8, 12), {
    ...iron,
    colors: mood.trinket,
    light: 0.5,
    lead: 3.4,
  })
  cut(box(left, y + 14, wide, 17), {
    ...DECK,
    colors: mood.deck,
    cut: strips(0, 58),
  })
  if (chance > 0.5 && wide > CELL * 2) {
    // Pots hang from hooks below it.
    for (const part of [0.62, 0.86]) {
      const x = wall + way * wide * part
      const reach = 13 + scatter(Math.round(x), seed) * 7
      cut(limb([x, y + 28, x, y + 58], [2.4]), { ...iron, lead: 3 })
      cut(ellipse(x, y + 58 + reach, reach, reach * 0.9, 16), {
        ...iron,
        colors: mood.trinket,
        lead: 4,
      })
    }
  }
}

/** A beam on ropes, or the wheel of a chandelier. */
const cutHung = (
  { cut, mood, seed, footing }: DeckOptions,
  { left, right, y, chance }: Place,
) => {
  const wide = right - left
  const iron = { ...PROP, colors: mood.prop, light: 0.46 }
  if (footing.length <= 6 && chance > 0.7) {
    const middle = (left + right) / 2
    cut(
      [
        left + 6,
        y + 14,
        right - 6,
        y + 14,
        right - wide * 0.2,
        y + 40,
        middle,
        y + 58,
        left + wide * 0.2,
        y + 40,
      ],
      { ...DECK, colors: mood.deck, cut: fan(middle, y - 90, 32), inner: 3 },
    )
    cut(ellipse(middle, y + 70, 13, 17, 14), {
      ...DECK,
      colors: mood.trinket,
      lead: 5,
    })
    for (const part of [0.16, 0.38, 0.62, 0.84]) {
      const x = left + wide * part
      const foot = y + 22 + 32 * Math.sin(part * Math.PI)
      cut(box(x - 6, foot, 12, 24), {
        ...DECK,
        colors: mood.trinket,
        light: 0.62,
        lead: 3.4,
      })
      cut([x - 6, foot + 26, x, foot + 44, x + 6, foot + 26], {
        colors: ["#ffcf7a"],
        light: 0.66,
        unlit: 0.85,
        lead: 3,
      })
    }
    return
  }
  // The rope goes round the beam.
  cut(
    [
      left + 2,
      y + 14,
      right - 2,
      y + 14,
      right - 14,
      y + 42,
      left + 14,
      y + 42,
    ],
    { ...DECK, colors: mood.deck, cut: strips(0, 88), inner: 3 },
  )
  for (const x of [left + HOLD_INSET, right - HOLD_INSET]) {
    for (const aside of [-7, 1])
      cut(
        [
          x + aside,
          y + 11,
          x + aside + 7,
          y + 11,
          x + aside + 5,
          y + 48,
          x + aside - 2,
          y + 48,
        ],
        { ...iron, light: 0.6, lead: 3 },
      )
  }
  if (chance < 0.35 && footing.row % 2) return
  for (let i = 0; i < Math.floor(wide / 90); i += 1) {
    const x = left + 70 + i * 90
    if (x > right - 60) break
    const long = 22 + scatter(i, seed) * 30
    cut(
      [
        x - 15,
        y + 42,
        x + 15,
        y + 42,
        x + 12,
        y + 42 + long,
        x,
        y + 54 + long,
        x - 12,
        y + 42 + long,
      ],
      { ...PROP, colors: mood.trinket, light: 0.44, lead: 4 },
    )
  }
}

/** Boards from one stone to the other: a hatch, or a bridge. */
const cutSpan = ({ cut, mood }: DeckOptions, { left, right, y }: Place) => {
  cut(box(left, y + 14, right - left, 15), {
    ...DECK,
    colors: mood.deck,
    cut: strips(0, 44),
  })
  for (const [x, way] of [
    [left, 1],
    [right, -1],
  ]) {
    cut([x, y + 26, x + way * 40, y + 26, x + way * 12, y + 58, x, y + 62], {
      ...PROP,
      colors: mood.prop,
      light: 0.46,
    })
  }
}

const HOLDS: Record<
  Footing["hold"],
  (options: DeckOptions, place: Place) => void
> = {
  span: cutSpan,
  arms: cutArms,
  stand: cutStand,
  pillars: cutPillars,
  ropes: cutHung,
}

/** Cuts a platform and all that holds it, but ropes that swing. */
export const cutDeck = (options: DeckOptions) => {
  const { cut, footing, seed, cells, mood, word, isOnGreat, hasSlabs } = options
  const { from, to, row, hold, key } = footing
  const left = from * CELL
  const right = to * CELL
  const y = row * CELL
  const place = { left, right, y, chance: scatter(key, seed + 77) }
  const behind = receding(cut)
  /** Only its board is something to stand on. */
  const held: DeckOptions = {
    ...options,
    cut: (points, glass) =>
      (glass.colors === mood.deck ? cut : behind)(points, glass),
  }
  if (isOnGreat) cutSpan(held, place)
  else if (hasSlabs) HOLDS[hold](held, place)
  if (word) {
    ledges[word]?.({
      cut,
      hues: mood,
      seed: seed + key,
      x: left,
      y,
      width: right - left,
      isHeld: [cells.isSolid(from - 1, row), cells.isSolid(to, row)],
    })
  }
}

/** The edge that one stands on, over all that a room is trimmed with. */
export const cutDeckEdge = (cut: Cutter, { from, to, row, hold }: Footing) => {
  const over = hold === "span" ? 0 : OVERHANG
  cutSlimEdge(cut, from * CELL - over, to * CELL + over, row * CELL)
}
