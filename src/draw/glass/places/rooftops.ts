import { CELL } from "@/src/sim/grid"
import type { Cells } from "../cells"
import { lineIn } from "../cells"
import type { Character } from "../characters/character"
import { strips } from "../cuts"
import { shareOf } from "../far"
import type { Footing } from "../footing"
import { scatter } from "../noise"
import { receding } from "../recede"
import { overRoofs } from "../roofs"
import { arch, box, ellipse, limb, type Spans } from "../shapes"
import type { Cutter, Sheet } from "../sheet"
import { stoneOf } from "../slants"
import type { Place } from "./place"

/*
 * What a room is built of where there are no walls: houses. What one stands on is a roof of
 * large tiles, and under it is a dark front with a light on here and there. What is solid
 * overhead is a bank of cloud. Their outlines tell the truth, as those of stone do.
 */

type Options = Readonly<{
  sheet: Sheet
  cells: Cells
  seed: number
  /** Slopes are stairs here, and not ramps. */
  hasStairs: boolean
}>

/** So many cells at most a bank of cloud hangs down over what is beside it. */
const MOST_BANK = 5

/** Asks something of a cell. */
type Ask = (column: number, row: number) => boolean

const FRONT = ["#123228", "#15382d", "#0f2b23"]
const TILES = ["#1f6149", "#256b51", "#1a5741", "#2d7659"]
const EDGE = ["#9cc98f", "#aad59b"]
const CLOUD = ["#3f7d5c", "#468663", "#397455"]
const LINING = ["#c4e4a8", "#d0ecb4"]
const IRON = ["#1c3d34", "#22463b"]
const WARM = ["#ffc45e", "#ffd488", "#ffb04a"]

/** How far down from its upper edge a roof goes, until the front of the house begins. */
const ROOF = CELL * 1.5
const TILE = { wide: 96, high: 46 }
/** So far apart it is asked where a roof begins. */
const STEP = 6

/**
 * Which cells are cloud: all that is solid up to the top of the room, but for what goes on
 * down to its foot, and what is level with such cells.
 */
const findClouds = ({ isStone, columns, rows }: Cells) => {
  const clouds = Array.from({ length: rows }, () =>
    Array.from({ length: columns }, () => false),
  )
  const all = Array.from({ length: columns }, (_, column) => {
    let row = 0
    while (row < rows && isStone(column, row)) row += 1
    return row
  })
  // What goes on down beside the open is the wall of a house.
  const depths = all.map((depth, i) => {
    const beside = Math.min(all[i - 1] ?? rows, all[i + 1] ?? rows)
    return depth < rows && depth - beside > MOST_BANK ? beside : depth
  })
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const depth = depths[column]
      if (depth < rows && row < depth) clouds[row][column] = true
    }
    // The walls at both sides end in the same bank
    for (const way of [1, -1]) {
      for (let i = 1; i < columns; i += 1) {
        const column = way > 0 ? i : columns - 1 - i
        if (depths[column] === rows && clouds[row][column - way])
          clouds[row][column] = true
      }
    }
  }
  return (column: number, row: number) => !!clouds[row]?.[column]
}

/** Only where these cells are. */
const within = (spans: Spans, columns: number, has: Ask): Spans => ({
  ...spans,
  at(y) {
    const row = Math.floor(y / CELL)
    const all = spans.at(y)
    const found: number[] = []
    for (let i = 0; i < all.length; i += 2) {
      const last = Math.min(columns, Math.ceil(all[i + 1] / CELL))
      for (let at = Math.floor(all[i] / CELL); at < last; at += 1) {
        if (!has(at, row)) continue
        const from = Math.max(all[i], at * CELL)
        const to = Math.min(all[i + 1], (at + 1) * CELL)
        if (found.at(-1) === from) found[found.length - 1] = to
        else found.push(from, to)
      }
    }
    return found
  },
})

/** Tiles like the scales of a fish, each row over the one below. */
const scales = (x: number, y: number) => {
  const { wide, high } = TILE
  const row = Math.floor(y / high)
  const keyIn = (one: number) => {
    const shift = one & 1 ? wide / 2 : 0
    const column = Math.floor((x + shift) / wide)
    return { column, middle: (column + 0.5) * wide - shift }
  }
  const over = keyIn(row - 1)
  const isOver =
    ((x - over.middle) / (wide / 2)) ** 2 +
      ((y - row * high) / (high * 0.8)) ** 2 <
    1
  const own = isOver ? row - 1 : row
  return (own + 9) * 211 + (isOver ? over : keyIn(row)).column + 5
}

/** The stone that is so near under the open sky. */
const roofsOf = (
  { at, isSolid, columns, height }: Cells,
  isCloud: Ask,
  deep: number,
): Spans => {
  const count = (columns * CELL) / STEP
  const edges = Array.from({ length: count }, (_, i) => {
    const x = (i + 0.5) * STEP
    const column = Math.floor(x / CELL)
    const part = x / CELL - column
    const found: number[] = []
    for (let row = 1; row < height / CELL; row += 1) {
      const line = lineIn(at(column, row))
      if (line && !line.isRoof)
        found.push(row * CELL + line.left + (line.right - line.left) * part)
      else if (
        isSolid(column, row) &&
        !isCloud(column, row) &&
        !isSolid(column, row - 1) &&
        !lineIn(at(column, row - 1))
      )
        found.push(row * CELL)
    }
    return found
  })
  return {
    top: 0,
    bottom: height,
    at(y) {
      const spans: number[] = []
      const row = Math.floor(y / CELL)
      for (let i = 0; i < count; i += 1) {
        const x = i * STEP
        const column = Math.floor(x / CELL)
        const isIn =
          (isSolid(column, row) || lineIn(at(column, row))) &&
          edges[i].some((edge) => y >= edge && y < edge + deep)
        if (!isIn) continue
        if (spans.at(-1) === x) spans[spans.length - 1] = x + STEP
        else spans.push(x, x + STEP)
      }
      return spans
    },
  }
}

const cutClouds = ({ sheet, cells, seed }: Options, isCloud: Ask) => {
  const { isStone, at, columns, rows } = cells
  /** Where a bank ends below, in pixels, or null if it doesn't here. */
  const footAt = (column: number, row: number) => {
    if (!isCloud(column, row)) return null
    const line = lineIn(at(column, row))
    if (line) return row * CELL + (line.left + line.right) / 2
    return isStone(column, row + 1) ? null : (row + 1) * CELL
  }
  const mass = within(stoneOf(cells, false), columns, isCloud)
  sheet.lay(mass, {
    colors: CLOUD,
    light: 0.5,
    unlit: 0.72,
    cut: (x, y) =>
      Math.floor((y + 40 * Math.sin(x / 210)) / 130) * 40 +
      Math.floor((x + Math.floor(y / 130) * 210) / 560) +
      9,
    lead: 4,
    inner: 2,
    even: 0.5,
  })
  // Round and bright along the lower edge, where the moon gets at it
  for (const [grow, glass] of [
    [0, { colors: LINING, light: 0.62, unlit: 0.8 }],
    [-12, { colors: CLOUD, light: 0.54, unlit: 0.72 }],
  ] as const) {
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        const foot = footAt(column, row)
        if (foot === null || column % 2) continue
        const key = column * 7 + row
        const size = 84 + scatter(key, seed) * 34 + grow
        const down = size * 0.56
        const x = (column + 1) * CELL
        sheet.cut(ellipse(x, foot + 13 + grow - down, size, down, 26), {
          ...glass,
          lead: 4,
          even: 0.5,
        })
      }
    }
  }
}

/** Somebody is at home: a small window here and there, in what is thick enough. */
const cutLights = ({ sheet, cells, seed }: Options, isCloud: Ask) => {
  const cut = receding(sheet.cut)
  const { isSolid, columns, rows } = cells
  const isThick = (column: number, row: number) => {
    for (let v = -2; v <= 2; v += 1)
      for (let u = -1; u <= 2; u += 1)
        if (!isSolid(column + u, row + v) || isCloud(column + u, row + v))
          return false
    return true
  }
  const found: { x: number; y: number }[] = []
  for (let row = 2; row < rows - 1; row += 1) {
    for (let column = 1; column < columns - 2; column += 1) {
      if (!isThick(column, row)) continue
      const [x, y] = [(column + 1) * CELL, (row + 0.9) * CELL]
      if (found.some((one) => Math.hypot(one.x - x, one.y - y) < CELL * 4.5))
        continue
      found.push({ x, y })
      const isLit = scatter(column * 5 + row, seed) < 0.45
      cut(arch(x, y + 7, 62, 100), { colors: IRON, light: 0.5, lead: 5 })
      cut(arch(x, y, 44, 84), {
        colors: isLit ? WARM : ["#2a5a48"],
        light: isLit ? 0.92 : 0.4,
        unlit: isLit ? 0.5 : 0.7,
        shines: isLit,
        lead: 4,
      })
      for (const [u, v, w, h] of [
        [-22, -40, 44, 4],
        [-2, -84, 4, 84],
      ])
        cut(box(x + u, y + v, w, h), { colors: IRON, light: 0.3, lead: 3 })
    }
  }
}

/** All that is solid, but for the gold on it. */
const cutRooftops = (options: Options) => {
  const { sheet, cells, hasStairs } = options
  const { isSolid, isStone, columns, rows } = cells
  const isCloud = findClouds(cells)
  const isHouse = (column: number, row: number) => !isCloud(column, row)
  sheet.lay(within(stoneOf(cells, hasStairs), columns, isHouse), {
    colors: FRONT,
    light: 0.24,
    unlit: 0.7,
    cut: (x, y) =>
      Math.floor(y / 240) * 70 +
      Math.floor((x + Math.floor(y / 240) * 130) / 300),
    lead: 7,
    inner: 2,
    even: 0.5,
  })
  cutLights(options, isCloud)
  // A gutter, and the tiles over it
  sheet.lay(roofsOf(cells, isCloud, ROOF + 15), {
    colors: EDGE,
    light: 0.3,
    unlit: 0.7,
    cut: strips(0, 240),
    lead: 5,
  })
  sheet.lay(roofsOf(cells, isCloud, ROOF), {
    colors: TILES,
    light: 0.4,
    unlit: 0.7,
    cut: scales,
    lead: 5,
    inner: 3,
    even: 0.3,
  })
  // The moon is on each side that one may run into. Any more `unlit`, and it is taken for
  // stone, which a fight makes darker than the air: see `scene.ts`.
  const rim = { colors: EDGE, light: 0.9, unlit: 0.75, lead: 4.5 }
  for (const side of [-1, 1] as const) {
    for (let column = 0; column < columns; column += 1) {
      const isEdge = (row: number) =>
        row >= 0 &&
        row < rows &&
        isSolid(column, row) &&
        isHouse(column, row) &&
        !isStone(column + side, row)
      for (let row = 0; row < rows; row += 1) {
        if (!isEdge(row) || isEdge(row - 1)) continue
        let to = row
        while (isEdge(to)) to += 1
        const x = (side < 0 ? column : column + 1) * CELL
        sheet.cut(
          box(side < 0 ? x - 2 : x - 12, row * CELL, 14, (to - row) * CELL),
          { ...rim, cut: strips(Math.PI / 2, 240) },
        )
      }
    }
  }
  const undersides = cells.stretches(
    (column, row) =>
      row < rows - 1 &&
      isSolid(column, row) &&
      isHouse(column, row) &&
      !isStone(column, row + 1),
  )
  for (const { from, to, row } of undersides)
    sheet.cut(box(from * CELL, (row + 1) * CELL - 12, (to - from) * CELL, 14), {
      ...rim,
      light: 0.3,
      cut: strips(0, 240),
    })
  cutClouds(options, isCloud)
}

/** So light at most is what was blue as slate, and not as a flower. */
const SLATE = 150
/** How much of each is in the copper of old roofs. */
const COPPER = [0.5, 1.22, 0.84]

/** Blue roofs, bricks and glass turn to copper that has been rained on, as light as before. */
const coppered = (color: string) => {
  const [red, green, blue] = [1, 3, 5].map((from) =>
    parseInt(color.slice(from, from + 2), 16),
  )
  const gray = red * 0.3 + green * 0.55 + blue * 0.15
  const isBlue = blue > green * 1.04 && green >= red * 0.94
  if (!isBlue || gray > SLATE) return color
  return `#${COPPER.map((part) =>
    Math.round(gray * part)
      .toString(16)
      .padStart(2, "0"),
  ).join("")}`
}

/** Higher than this, in cells, a mast would be in the way. */
const MOST_MAST = 7
const FINIAL = CELL * 2.6

/** What platforms stand on: iron masts, so slim that one sees past them. */
const cutMasts = (
  cut: Cutter,
  { at, isStone, edgeAt, rows }: Cells,
  footings: readonly Footing[],
) => {
  const iron = { colors: IRON, light: 0.5, unlit: 0.8, lead: 3.5 }
  for (const { from, to, row } of footings) {
    const y = row * CELL + 12
    const wide = (to - from) * CELL
    const places = to - from > 5 ? [0.2, 0.8] : [0.5]
    for (const part of places) {
      const x = from * CELL + wide * part
      const column = Math.floor(x / CELL)
      let below = row + 1
      while (below < rows && at(column, below) === "empty") below += 1
      const isHigh = below - row > MOST_MAST
      const foot = isHigh
        ? y + FINIAL
        : isStone(column, below)
          ? edgeAt(x, below, true)
          : below * CELL
      cut(limb([x, y, x, foot + 4], isHigh ? [6, 3] : [6, 8]), iron)
      const arm = Math.min(70, wide * 0.2)
      for (const way of [-1, 1]) {
        const brace = [arm, 6, arm * 0.55, 26, 0, arm + 16]
        cut(
          limb(
            brace.map((value, i) => (i % 2 ? y + value : x + way * value)),
            [4],
          ),
          iron,
        )
      }
      // What hangs in the air ends in a ball of iron, as a lamp does.
      if (isHigh) cut(ellipse(x, foot, 13, 13, 14), iron)
    }
  }
}

/** There is none of what a wall or a ceiling would have to hold. */
const OPEN_AIR: Character = {
  window: null,
  hasNave: false,
  hasSlabs: false,
  hasLamps: false,
  hasRoses: false,
  boards: null,
}
/** What is so large a part of a room is a wall, and there are none. */
const WALL_PART = 0.13

export const rooftops: Place = {
  character(usual, name) {
    const look = (name && overRoofs[name]) ?? usual
    const isMadeForIt = !!look?.isOpenAir
    return {
      ...look,
      ...OPEN_AIR,
      ...(isMadeForIt && look),
      keepsWalls: isMadeForIt,
    }
  },
  // The sky is behind it all.
  wall() {},
  isWall: (points, { shines }, cells) =>
    !shines && shareOf(points, cells) >= WALL_PART,
  whereNone: "nothing",
  cutProps: (cut, cells, footings) => cutMasts(receding(cut), cells, footings),
  // Blue belongs to the library.
  glaze: (cut) => (points, glass) =>
    cut(points, { ...glass, colors: glass.colors.map(coppered) }),
  stone: { build: cutRooftops, hasCeilings: false },
}
