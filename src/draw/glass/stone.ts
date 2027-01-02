import type { Mood } from "@/src/draw/moods/mood"
import { CELL } from "@/src/sim/grid"
import type { Cells } from "./cells"
import { bricks, type Cut, fan, shards, strips } from "./cuts"
import { LIP, LIP_HEIGHT, LIP_TOP } from "./edges"
import { scatter } from "./noise"
import { cutSlants, stoneOf } from "./slants"
import { cornerVault, windowShape } from "./ribs"
import { dull, receding } from "./recede"
import { box, ellipse, limb } from "./shapes"
import type { Cutter, Sheet } from "./sheet"

/*
 * What a room is built of. Its outline tells the truth: stone stands out by no
 * more than `MOST_OUT` from where it can be touched, and floors are where their
 * gold is. What reaches farther (vaults, roots) is dark, and has no pale edge.
 */

/** How far stone may stand out of its cells, in pixels. */
const MOST_OUT = 16
/** A floor sticks out a little over the wall below it. */
export const OVERHANG = 7

/** A corner under a ceiling, `reach` wide and high. `way` is where the room is. */
export type Corner = Readonly<{
  x: number
  y: number
  way: 1 | -1
  reach: number
  mood: Mood
}>

/** What a part of the castle has instead of stone. All of it can be left out. */
export type StoneLook = Readonly<{
  /** How it is cut. This goes before how a room cuts it. */
  cut?: Cut
  /** How light it is, by how many cells it is to the open, and while a room is lost. */
  mass?: readonly number[]
  unlit?: number
  /** How much color its pale edge loses, as gold is only what one stands on. */
  duller?: number
  /** What its sides are trimmed with. */
  hem?: Readonly<{ colors: readonly string[]; light: number }>
  /** What is in the corners under its ceilings, and not a vault. */
  corner?: (cut: Cutter, corner: Corner) => void
  /** Whether there are blind windows in it, and cracks. */
  hasNiches?: boolean
  hasCracks?: boolean
  /** Whether slopes overhead are trimmed. */
  hasCeilings?: boolean
  /** Cuts all that is solid, in place of stone and of what is said above. */
  build?: (stone: StoneOptions) => void
  /** What is let into it, under its edges. */
  inside?: (stone: StoneOptions) => void
  /** What stands before it, over its edges. */
  before?: (stone: StoneOptions) => void
}>

export type StoneOptions = Readonly<{
  sheet: Sheet
  cells: Cells
  mood: Mood
  seed: number
  /** Slopes are stairs here, and not ramps. */
  hasStairs: boolean
  /** Whether anything is let into thick stone. */
  hasNiches: boolean
  /** How it is cut, if it isn't laid in courses. */
  stoneCut?: Cut
  /** How stone is in this part of the castle. */
  look?: StoneLook
}>

/** How light stone is, by how many cells it is to the open. The wall is lighter. */
const MASS = [0, 0.28, 0.2, 0.15, 0.12]
/** So much of its color goes from its edge. */
const DULLER = 0.6

const cutMass = ({
  sheet,
  cells,
  mood,
  hasStairs,
  look: { cut, mass = MASS, unlit = 0.66 } = {},
  stoneCut = bricks(118, CELL, 5),
}: StoneOptions) => {
  const { isSolid } = cells
  /** How many cells it is to the open: deep stone is nearly black. */
  const depthAt = (x: number, y: number) => {
    const column = Math.floor(x / CELL)
    const row = Math.floor(y / CELL)
    for (let depth = 1; depth < 4; depth += 1) {
      for (let v = -depth; v <= depth; v += 1) {
        for (let u = -depth; u <= depth; u += 1) {
          if (!isSolid(column + u, row + v)) return depth
        }
      }
    }
    return 4
  }
  sheet.lay(stoneOf(cells, hasStairs), {
    colors: mood.stone,
    light: (x, y) => mass[depthAt(x, y)],
    unlit,
    cut: cut ?? stoneCut,
    inner: 3.4,
    lead: 7,
  })
}

type Edge = Readonly<{
  cut: Cutter
  mood: Mood
  seed: number
  glass: Readonly<{ colors: readonly string[]; light: number; unlit: number }>
}>

/** What hangs from a ceiling, from one x to another, at this height. */
const UNDERSIDES: Record<
  Mood["edge"],
  (edge: Edge, from: number, to: number, y: number) => void
> = {
  corbels({ cut, glass }, from, to, y) {
    const count = Math.round((to - from) / 60)
    for (let i = 0; i < count; i += 1) {
      const x = from + ((i + 0.5) * (to - from)) / count
      cut(
        [
          x - 21,
          y - 9,
          x + 21,
          y - 9,
          x + 15,
          y + 6,
          x + 7,
          y + MOST_OUT,
          x - 7,
          y + MOST_OUT,
          x - 15,
          y + 6,
        ],
        { ...glass, lead: 4.6 },
      )
    }
    cut(box(from, y - 13, to - from, 13), {
      ...glass,
      light: glass.light * 1.15,
      cut: strips(0, 92),
      lead: 4.6,
      inner: 2.6,
    })
  },
  bricks({ cut, glass, seed }, from, to, y) {
    for (let x = from, i = 0; x < to - 8; i += 1) {
      const wide = Math.min(to - x, 34 + scatter(i, seed) * 26)
      const out = i % 2 ? 4 : 9 + scatter(i, seed + 1) * (MOST_OUT - 9)
      cut(box(x, y - 26, wide, 26 + out), { ...glass, lead: 4.6 })
      x += wide
    }
  },
  roots({ cut, glass, mood, seed }, from, to, y) {
    for (let i = 0; i < (to - from) / 130; i += 1) {
      const x = from + 30 + i * 130 + scatter(i, seed) * 60
      if (x > to - 20) break
      const long = 40 + scatter(i, seed + 2) * 100
      const way = scatter(i, seed + 3) < 0.5 ? -1 : 1
      cut(
        limb(
          [
            x,
            y - 20,
            x + way * 12,
            y + long * 0.4,
            x - way * 6,
            y + long * 0.75,
            x + way * 14,
            y + long,
          ],
          [8, 5, 3.6, 2],
        ),
        { colors: mood.prop, light: 0.34, unlit: 0.66, lead: 3.6 },
      )
    }
    const wave: number[] = []
    const count = Math.max(2, Math.round((to - from) / 46))
    for (let i = 0; i <= count; i += 1) {
      const isEnd = i === 0 || i === count
      wave.push(
        from + ((to - from) * i) / count,
        y - 4 + (isEnd ? 0 : scatter(i, seed + 5) * (MOST_OUT - 6)),
      )
    }
    cut(limb(wave, [9]), {
      ...glass,
      cut: strips(0.2, 88),
      lead: 4.6,
      inner: 2.6,
    })
  },
  eaves({ cut, glass, mood }, from, to, y) {
    cut(box(from, y - 16, to - from, 18), {
      ...glass,
      cut: strips(0, 150),
      lead: 4.6,
    })
    const count = Math.max(1, Math.round((to - from) / 120))
    for (let i = 0; i < count; i += 1) {
      const x = from + ((i + 0.5) * (to - from)) / count
      cut(
        [
          x - 15,
          y - 24,
          x + 15,
          y - 24,
          x + 15,
          y + 8,
          x + 8,
          y + MOST_OUT,
          x - 15,
          y + MOST_OUT,
        ],
        { colors: mood.prop, light: 0.46, unlit: 0.7, lead: 5 },
      )
    }
  },
  drips({ cut, glass, seed }, from, to, y) {
    for (let x = from + 14, i = 0; x < to - 14; i += 1) {
      const wide = 13 + scatter(i, seed) * 20
      const long =
        scatter(i, seed + 4) < 0.16
          ? 46 + scatter(i, seed + 6) * 40
          : 8 + scatter(i, seed + 7) * (MOST_OUT - 8)
      const thin = long > MOST_OUT ? wide * 0.3 : wide * 0.7
      cut(
        [
          x - wide,
          y - 16,
          x + wide,
          y - 16,
          x + wide * 0.8,
          y + 2,
          x + thin * 0.6,
          y + long * 0.6,
          x,
          y + long,
          x - thin * 0.6,
          y + long * 0.6,
          x - wide * 0.8,
          y + 2,
        ],
        { ...glass, isSoft: true, lead: 4.4 },
      )
      x += wide * 1.75
    }
  },
}

/** The edge of a wall that looks to one side, over so many pixels down. */
const cutSide = (
  { cut, mood, seed, glass }: Edge,
  x: number,
  way: 1 | -1,
  from: number,
  to: number,
) => {
  const { edge } = mood
  if (edge === "roots" || edge === "drips") {
    const count = Math.max(2, Math.round((to - from) / 52))
    const wave: number[] = []
    for (let i = 0; i <= count; i += 1) {
      const isEnd = i === 0 || i === count
      const out = isEnd ? -5 : scatter(i, seed + x) * (MOST_OUT - 9) - 3
      wave.push(x + way * out, from + ((to - from) * i) / count)
    }
    cut(limb(wave, [8]), {
      ...glass,
      cut: strips(Math.PI / 2, 70),
      lead: 4.6,
      inner: 2.6,
    })
    return
  }
  if (edge === "eaves") {
    cut(box(way > 0 ? x - 13 : x - 3, from, 16, to - from), {
      ...glass,
      cut: strips(Math.PI / 2, 180),
      lead: 5,
    })
    return
  }
  // Long and short stones by turns, as at the corner of a house
  const count = Math.max(1, Math.round((to - from) / 58))
  const high = (to - from) / count
  for (let i = 0; i < count; i += 1) {
    const isLong = i % 2 === 0
    const inside = isLong ? 40 : 20
    const out = isLong ? 9 : 3
    const left = way > 0 ? x - inside : x - out
    cut(box(left, from + i * high, inside + out, high), {
      ...glass,
      light: glass.light * (isLong ? 1.08 : 0.94),
      lead: 5,
    })
  }
}

const cutEdges = (options: StoneOptions) => {
  const { sheet, cells, mood, seed, look = {} } = options
  const { isSolid, isStone, rows, columns } = cells
  // Without its color, as gold is only what one stands on.
  const colors = mood.rim.map((color) => dull(color, look.duller ?? DULLER))
  const glass = { colors, light: 0.66, unlit: 0.84, ...look.hem }
  const edge: Edge = { cut: sheet.cut, mood, seed, glass }
  // Nobody stands on a ceiling: its trimming is duller than the gold of a floor.
  const ceiling: Edge = {
    ...edge,
    glass: { ...glass, light: 0.3, unlit: 0.6 },
  }
  for (const side of [-1, 1] as const) {
    for (let column = 0; column < columns; column += 1) {
      const isEdge = (row: number) =>
        row < rows &&
        row >= 0 &&
        isSolid(column, row) &&
        !isStone(column + side, row)
      for (let row = 0; row < rows; row += 1) {
        if (!isEdge(row) || isEdge(row - 1)) continue
        let to = row
        while (isEdge(to)) to += 1
        const x = (side < 0 ? column : column + 1) * CELL
        cutSide(edge, x, side, row * CELL, to * CELL)
      }
    }
  }
  const undersides = cells.stretches(
    (column, row) =>
      row < rows - 1 && isSolid(column, row) && !isStone(column, row + 1),
  )
  for (const { from, to, row } of undersides) {
    UNDERSIDES[mood.edge](ceiling, from * CELL, to * CELL, (row + 1) * CELL)
  }
}

/** Corners under a ceiling get a piece of vault: no room is a box. */
const LEAST_VAULT = 70
const MOST_VAULT = 290

const cutVaults = ({ sheet, cells, mood, seed, look }: StoneOptions) => {
  const { isSolid, at, rows, columns } = cells
  const isOpen = (column: number, row: number) => at(column, row) === "empty"
  for (let row = 1; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      if (!isOpen(column, row) || !isSolid(column, row - 1)) continue
      for (const way of [1, -1] as const) {
        if (!isSolid(column - way, row) || at(column - way, row) === undefined)
          continue
        let right = 0
        while (
          isOpen(column + way * right, row) &&
          isSolid(column + way * right, row - 1)
        )
          right += 1
        let down = 0
        while (isOpen(column, row + down) && isSolid(column - way, row + down))
          down += 1
        const reach = Math.min(
          MOST_VAULT * (0.8 + 0.2 * scatter(column, seed)),
          right * CELL * 0.5,
          down * CELL * 0.62,
        )
        if (reach < LEAST_VAULT) continue
        const x = (way > 0 ? column : column + 1) * CELL
        const y = row * CELL
        if (look?.corner) {
          look.corner(sheet.cut, { x, y, way, reach, mood })
          continue
        }
        const vault = { unlit: 0.72, lead: 6, inner: 2.6 }
        // A pale rib runs along its edge, and ends on a corbel.
        sheet.cut(cornerVault(x, y, way, reach + 20), {
          ...vault,
          colors: mood.rim,
          light: 0.44,
          cut: fan(x + way * reach, y + reach, 34),
        })
        sheet.cut(
          [
            x,
            y + reach + 2,
            x + way * 26,
            y + reach + 2,
            x + way * 20,
            y + reach + 20,
            x + way * 7,
            y + reach + 40,
            x,
            y + reach + 46,
          ],
          { ...vault, colors: mood.rim, light: 0.5 },
        )
        sheet.cut(cornerVault(x, y, way, reach), {
          ...vault,
          colors: mood.stone,
          light: 0.44,
          cut: fan(x + way * reach, y + reach, 26, [reach * 1.2]),
        })
        sheet.cut(cornerVault(x, y, way, reach * 0.52), {
          ...vault,
          colors: mood.deep,
          light: 0.3,
          cut: fan(x, y, 9),
        })
      }
    }
  }
}

const MOST_NICHE = 2.6
const LEAST_NICHE = 1.3

/** Finds places in thick stone, in cells, the largest first. */
export const findNiches = ({ isSolid, rows, columns }: Cells) => {
  const isThick = (x: number, y: number, reach: number) => {
    const far = reach + 0.8
    for (let row = Math.floor(y - far); row < y + far; row += 1) {
      for (let column = Math.floor(x - far); column < x + far; column += 1) {
        if (!isSolid(column, row)) return false
      }
    }
    return true
  }
  const places: { x: number; y: number; reach: number }[] = []
  for (let y = 0; y <= rows; y += 0.5) {
    for (let x = 0; x <= columns; x += 0.5) {
      let reach = Math.min(
        MOST_NICHE,
        Math.min(x, y, columns - x, rows - y) - 0.3,
      )
      while (reach >= LEAST_NICHE && !isThick(x, y, reach)) reach -= 0.25
      if (reach >= LEAST_NICHE) places.push({ x, y, reach })
    }
  }
  places.sort((a, b) => b.reach - a.reach)
  const chosen: typeof places = []
  for (const place of places) {
    const isFree = chosen.every(
      ({ x, y, reach }) =>
        Math.hypot(x - place.x, y - place.y) > reach + place.reach + 0.7,
    )
    if (isFree) chosen.push(place)
  }
  return chosen
}

/** What was let into thick stone: a blind window, or a niche with a candle. */
const cutNiches = ({ sheet, cells, mood, seed }: StoneOptions) => {
  const cut = receding(sheet.cut)
  const dim = { unlit: 0.7, inner: 2.2, lead: 5 }
  for (const [i, niche] of findNiches(cells).entries()) {
    const x = niche.x * CELL
    const y = niche.y * CELL
    const reach = niche.reach * CELL
    if ((i + seed) % 2) {
      const petals = [6, 8, 10][seed % 3]
      const ring = (part: number) => ellipse(x, y, reach * part)
      cut(ring(1), {
        ...dim,
        colors: mood.rim,
        light: 0.3,
        cut: fan(x, y, petals * 2, [reach * 0.5]),
      })
      cut(ring(0.82), {
        ...dim,
        colors: mood.deep,
        light: 0.36,
        cut: fan(x, y, petals, [reach * 0.5]),
      })
      for (let petal = 0; petal < petals; petal += 1) {
        const angle = ((petal + 0.5) / petals) * Math.PI * 2
        cut(
          ellipse(
            x + Math.cos(angle) * reach * 0.56,
            y + Math.sin(angle) * reach * 0.56,
            reach * (1.45 / petals),
          ),
          { ...dim, colors: mood.niche, light: 0.3 },
        )
      }
      cut(ring(0.27), {
        ...dim,
        colors: mood.column,
        light: 0.32,
        cut: fan(x, y, petals / 2, [reach * 0.1]),
      })
      continue
    }
    const foot = y + reach * 0.92
    const wide = reach * 1.24
    const shape = (grow: number) =>
      windowShape(
        mood.outline,
        x,
        foot + grow * 0.5,
        wide + grow * 2,
        reach * 1.8 + grow * 1.5,
      )
    cut(shape(18), {
      ...dim,
      colors: mood.rim,
      light: 0.3,
      cut: fan(x, foot - reach * 0.8, 15),
    })
    cut(shape(0), { ...dim, colors: mood.deep, light: 0.3, cut: shards(60, i) })
    const jar = reach * 0.34
    cut(
      [
        x - jar * 0.7,
        foot - 4,
        x - jar,
        foot - jar * 1.1,
        x - jar * 0.45,
        foot - jar * 1.8,
        x + jar * 0.45,
        foot - jar * 1.8,
        x + jar,
        foot - jar * 1.1,
        x + jar * 0.7,
        foot - 4,
      ],
      { ...dim, colors: mood.trinket, light: 0.4, isSoft: true },
    )
  }
}

/** Cracks run from the open into the stone, and get thinner. */
const cutCracks = ({ sheet, cells, seed }: StoneOptions) => {
  const { isSolid, isStone } = cells
  const tops = cells.stretches(
    (column, row) =>
      row > 0 &&
      isSolid(column, row) &&
      isSolid(column, row + 1) &&
      !isStone(column, row - 1),
  )
  for (const { from, to, row } of tops) {
    for (let column = from + 1; column < to - 1; column += 1) {
      const key = column * 31 + row
      if (scatter(key, seed + 41) > 0.09) continue
      const x = (column + scatter(key, seed)) * CELL
      const y = row * CELL + 22
      const way = scatter(key, seed + 1) < 0.5 ? -1 : 1
      sheet.cut(
        limb(
          [
            x,
            y,
            x + way * 16,
            y + 26,
            x + way * 6,
            y + 48,
            x + way * 34,
            y + 76,
          ],
          [3.5, 3, 2, 0.8],
        ),
        { colors: ["#0c0a18"], light: 0.2, unlit: 0.9, lead: 3 },
      )
    }
  }
}

/** The gold on all that is solid, over whatever a room is trimmed with. */
export const cutLips = ({
  sheet,
  cells,
  mood,
  hasStairs,
  look,
}: StoneOptions) => {
  const { isStone, at } = cells
  const tops = cells.stretches(
    (column, row) =>
      row > 0 && at(column, row) === "solid" && !isStone(column, row - 1),
  )
  for (const { from, to, row } of tops) {
    const isOpenLeft = !isStone(from - 1, row) && !isStone(from - 1, row - 1)
    const isOpenRight = !isStone(to, row) && !isStone(to, row - 1)
    const left = from * CELL - (isOpenLeft ? OVERHANG : 0)
    const right = to * CELL + (isOpenRight ? OVERHANG : 0)
    const y = row * CELL + LIP_TOP
    // A cornice under the edge carries it.
    for (const [isOpen, x, way] of [
      [isOpenLeft, from * CELL, 1],
      [isOpenRight, to * CELL, -1],
    ] as const) {
      if (!isOpen) continue
      sheet.cut(
        [
          x - way * 10,
          y + 12,
          x + way * 34,
          y + 12,
          x + way * 22,
          y + 40,
          x - way * 2,
          y + 34,
        ],
        { colors: mood.rim, light: 0.52, unlit: 0.75, lead: 5 },
      )
    }
    sheet.cut(box(left, y, right - left, LIP_HEIGHT), {
      ...LIP,
      cut: strips(0, 76),
    })
    sheet.cut(box(from * CELL, y + LIP_HEIGHT + 1, (to - from) * CELL, 13), {
      colors: mood.rim,
      light: 0.34,
      unlit: 0.66,
      cut: strips(0, 114),
      lead: 4,
      inner: 2.4,
    })
  }
  const colors = mood.rim.map((color) => dull(color, look?.duller ?? DULLER))
  const rim = { colors, light: 0.34, unlit: 0.66, lead: 4 }
  cutSlants(sheet, cells, {
    lip: LIP,
    rim: { ...rim, inner: 2.4 },
    lipTop: LIP_TOP,
    lipHeight: LIP_HEIGHT,
    hasStairs,
    hasCeilings: look?.hasCeilings !== false,
  })
}

/** Everything that a room is built of, but for its gold. */
export const cutStone = (options: StoneOptions) => {
  if (options.look?.build) return options.look.build(options)
  cutVaults(options)
  cutMass(options)
  const { look, hasNiches } = options
  if (hasNiches && look?.hasNiches !== false) cutNiches(options)
  if (look?.hasCracks !== false) cutCracks(options)
  look?.inside?.(options)
  cutEdges(options)
  look?.before?.(options)
}
