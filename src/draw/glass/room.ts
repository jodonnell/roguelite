import {
  CELL,
  type Grid,
  roofIn,
  SCREEN_COLUMNS,
  SCREEN_ROWS,
} from "@/src/sim/grid"
import type { Box } from "@/src/sim/body"
import type { RoomName } from "@/src/sim/rooms"
import type { Ledge, Plan, Screen } from "@/src/sim/rooms/template"
import { bricks, type Cut, shards, strips } from "./cuts"
import { scatter } from "./noise"
import { arch, box, ellipse, lancet, spansOf } from "./shapes"
import { lifting, receding } from "./recede"
import { createSheet, type Cutter, type Sheet } from "./sheet"
import { characters } from "./characters"
import type { Character } from "./characters/character"
import { ledge } from "./characters/holding"
import { greats } from "./greats"
import { ledges } from "./ledges"
import { type Bay, cutBlindRose, cutNave, HUES } from "./walls"
import { cutSlants, isSlant, stoneOf } from "./slants"
import { type WindowName, windows } from "./windows"
import type { Picture } from "./windows/picture"

export const WIDTH = SCREEN_COLUMNS * CELL
export const HEIGHT = SCREEN_ROWS * CELL

type Place = Readonly<{ x: number; y: number }>
/** `top` is where it hangs from. */
export type Lamp = Place & Readonly<{ top: number }>
export type Chain = Readonly<{ x: number; top: number; bottom: number }>

export type RoomGlass = Readonly<{
  sheet: Sheet
  /** The light comes from here. It is above the room. */
  sun: Place
  /** The middle of the window. */
  window: Place
  /** Lamps that hang in it, and burn from the start. */
  lamps: readonly Lamp[]
  chains: readonly Chain[]
}>

/** What one screen of a room is painted from: the same makes the same. */
export type RoomPlan = Readonly<{
  /** All of the room, as the walls go on from one screen to the next. */
  grid: Grid
  screen: Screen
  /** The ways out of this screen, from its own top left corner. */
  doors: readonly Box[]
  seed: number
  window: WindowName
  /** Which room it is, if it has a character of its own. */
  name?: RoomName
  /** What is to be seen in the room as more than a platform or a ramp. */
  looks?: Pick<Plan, "ledges" | "greats" | "slopes">
}>

const GOLD = ["#ffd564", "#ffc23e", "#ffe08a", "#f5ae32"]
const STONE = ["#282355", "#312662", "#232c59", "#392a5e"]
const RIM = ["#7a6cc0", "#6a72c4", "#8a6cb8"]
/** The front of what one stands on, wherever a room says nothing else. */
const PALE_WOOD = ["#a8765c", "#b48266", "#9c6c56", "#ba8a6a"]
const SEA = ["#1f9a94", "#2fb5a0", "#1a7f92"]
const ROSE = ["#e8405f", "#f0607a", "#c92c55"]

/** From one column up to, not including, another. */
type Stretch = Readonly<{ from: number; to: number; row: number }>

/** Its cells are counted from the top left of the screen, and go on beyond it. */
const createCells = (grid: Grid, screen: Screen) => {
  const first = {
    column: screen.column * SCREEN_COLUMNS,
    row: screen.row * SCREEN_ROWS,
  }
  const at = (column: number, row: number) =>
    grid[first.row + row]?.[first.column + column]
  /** Outside a room its walls go on. */
  const isSolid = (column: number, row: number) => {
    const cell = at(column, row)
    return cell === undefined || cell === "solid"
  }
  /** Of stone, if only in a part of it. */
  const isStone = (column: number, row: number) =>
    isSolid(column, row) || isSlant(at(column, row))
  const stretches = (has: (column: number, row: number) => boolean) => {
    const found: Stretch[] = []
    for (let row = 0; row < SCREEN_ROWS; row += 1) {
      let from = -1
      for (let column = 0; column <= SCREEN_COLUMNS; column += 1) {
        const isIn = column < SCREEN_COLUMNS && has(column, row)
        if (isIn && from < 0) from = column
        if (isIn || from < 0) continue
        // It may go on in the screens beside this one.
        const goesOn = (on: number) => at(on, row) !== undefined && has(on, row)
        let to = column
        while (from <= 0 && goesOn(from - 1)) from -= 1
        while (to >= SCREEN_COLUMNS && goesOn(to)) to += 1
        found.push({ from, to, row })
        from = -1
      }
    }
    return found
  }
  return { at, isSolid, isStone, stretches }
}
type Cells = ReturnType<typeof createCells>

const outlineOf = ({ shape, width, height }: Picture, grow = 0) => {
  const w = width + grow * 2
  if (shape === "rose") return ellipse(0, -height / 2, w / 2, w / 2, 60)
  const outline = shape === "arch" ? arch : lancet
  return outline(0, grow, w, height + grow * 2)
}

/** A door in the floor begins below this row, and windows end above it. */
const LOWEST_ROW = SCREEN_ROWS - 3
/** A window may be smaller than there is room for, to be seen whole. */
const SIZES = [1, 0.8, 0.6]
const MOST_SCALE = 1.06
/** Smaller than this it looks like a badge, and not like a window. */
const LEAST_SCALE = 0.5

/** The open stretches in a column, between one stone and another. */
const openingsIn = (cells: Cells, column: number) => {
  const found: { ceiling: number; floor: number }[] = []
  let ceiling = 1
  for (let row = 1; row <= LOWEST_ROW + 1; row += 1) {
    if (row <= LOWEST_ROW && !cells.isSolid(column, row)) continue
    if (row > ceiling) found.push({ ceiling, floor: row - 1 })
    ceiling = row + 1
  }
  return found
}

/**
 * The biggest place for a window with the least in front of it. Where the stone
 * leaves too little room, it is as high as the room, and goes on behind it.
 */
const findWindowPlace = (
  cells: Cells,
  picture: Picture,
  seed: number,
  isHidden: (column: number, row: number) => boolean,
) => {
  let best = { x: 0, y: 0, scale: 0, worth: -Infinity }
  const tryPlace = (
    middle: number,
    { ceiling, floor }: ReturnType<typeof openingsIn>[number],
    size: number,
  ) => {
    const high = (floor + 1 - ceiling) * CELL - 74
    const scale = Math.min(MOST_SCALE, high / picture.height) * size
    const half = (picture.width * scale) / 2 / CELL
    if (middle - half < 1.2 || middle + half > SCREEN_COLUMNS - 1.2) return
    let covered = 0
    let all = 0
    const top = floor + 1 - Math.ceil((picture.height * scale) / CELL)
    for (let row = top; row <= floor; row += 1) {
      for (let at = Math.ceil(middle - half); at < middle + half; at += 1) {
        const cell = cells.at(at, row)
        all += 1
        if (cell === "solid" || isHidden(at, row)) covered += 1.9
        else if (cell !== "empty") covered += 0.55
      }
    }
    const aside = Math.abs(middle - SCREEN_COLUMNS / 2) / SCREEN_COLUMNS
    const worth =
      scale * (1 - covered / all) -
      aside * 0.35 +
      scatter(middle * 2, seed) * 0.12
    if (worth <= best.worth) return
    const y = (floor + 1) * CELL - 44
    best = { x: middle * CELL, y, scale, worth }
  }
  const middles = Array.from(
    { length: (SCREEN_COLUMNS - 6) * 2 + 1 },
    (_, i) => 3 + i / 2,
  )
  for (const middle of middles) {
    for (const opening of openingsIn(cells, Math.floor(middle))) {
      for (const size of SIZES) tryPlace(middle, opening, size)
    }
  }
  if (best.scale >= LEAST_SCALE) return best
  best.worth = -Infinity
  for (const middle of middles) {
    tryPlace(middle, { ceiling: 1, floor: LOWEST_ROW }, 1)
  }
  return best
}

/** Lower than this there is no room for anything on the wall. */
const LEAST_BAY_ROWS = 3
const MOST_BAY_COLUMNS = 5
const LEAST_BAY_COLUMNS = 3

/** Parts the wall that is seen into bays, over and under each floor. */
const findBays = (
  cells: Cells,
  isTaken: (x: number, y: number) => boolean,
): Bay[] => {
  /** The stretches of columns that are open from one row to another. */
  const parts: { from: number; to: number; ceiling: number; floor: number }[] =
    []
  for (let column = 1; column < SCREEN_COLUMNS - 1; column += 1) {
    for (const { ceiling, floor } of openingsIn(cells, column)) {
      const x = (column + 0.5) * CELL
      const middle = ((ceiling + floor + 1) / 2) * CELL
      if (floor + 1 - ceiling < LEAST_BAY_ROWS || isTaken(x, middle)) continue
      const next = parts.find(
        (part) =>
          part.to === column &&
          part.floor === floor &&
          part.ceiling === ceiling,
      )
      if (next) next.to += 1
      else parts.push({ from: column, to: column + 1, ceiling, floor })
    }
  }
  return parts.flatMap(({ from, to, ceiling, floor }) => {
    if (to - from < LEAST_BAY_COLUMNS) return []
    const count = Math.ceil((to - from) / MOST_BAY_COLUMNS)
    const width = ((to - from) * CELL) / count
    return Array.from({ length: count }, (_, i) => ({
      x: from * CELL + (i + 0.5) * width,
      width,
      floor: (floor + 1) * CELL,
      ceiling: ceiling * CELL,
    }))
  })
}

const cutWindow = (
  sheet: Sheet,
  picture: Picture,
  place: ReturnType<typeof findWindowPlace>,
) => {
  const { x, y, scale } = place
  const { width, height } = picture
  const cutFrame = sheet.cutterAt({ x, y, scale })
  cutFrame(outlineOf(picture, 26), {
    colors: ["#8a6a2e", "#a07a34", "#6f5a3a"],
    light: 0.6,
    unlit: 0.5,
    cut: (px, py) =>
      Math.floor(
        (Math.atan2(py + height / 2, px) / (Math.PI * 2) + 1) * 26 + 0.25,
      ),
    inner: 3,
    lead: 7,
  })
  const outline = outlineOf(picture)
  const clip = spansOf(
    outline.map((value, i) => value * scale + (i % 2 ? y : x)),
  )
  const cutPicture = sheet.cutterAt({ x, y, scale, clip })
  picture.draw(
    (points, glass) => cutPicture(points, { ...WINDOW_GLASS, ...glass }),
    outline,
  )
  // Bars hold so much glass.
  for (const side of [-1, 1]) {
    cutPicture(box((side * width) / 6 - 3, -height, 6, height), {
      colors: ["#3a2a3a"],
      light: 0.25,
      unlit: 0.8,
      lead: 4,
    })
  }
}
const WINDOW_GLASS = { unlit: 0.24, shines: true, lead: 5.5, inner: 3 }

/** A pale edge below and at the sides, so that stone is told from the wall. */
const RIM_GLASS = {
  colors: RIM,
  light: 0.5,
  unlit: 0.75,
  inner: 2.4,
  lead: 4,
}

const cutStone = (
  sheet: Sheet,
  cells: Cells,
  screen: Screen,
  hasStairs: boolean,
  { stone: colors = STONE, stoneCut = bricks(118, CELL, 5) }: Character,
) => {
  const { isSolid, isStone } = cells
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
  sheet.lay(stoneOf(cells.at, isSolid, hasStairs), {
    colors,
    light: (x, y) => [0, 0.5, 0.38, 0.3, 0.25][depthAt(x, y)],
    unlit: 0.72,
    cut: from(screen, stoneCut),
    inner: 3.4,
    lead: 7,
  })
  const rim = RIM_GLASS
  const runs = cells.stretches(
    (column, row) => isSolid(column, row) && !isStone(column, row + 1),
  )
  for (const { from, to, row } of runs) {
    const y = (row + 1) * CELL - 10
    sheet.cut(box(from * CELL, y, (to - from) * CELL, 8), {
      ...rim,
      cut: strips(0, 92),
    })
  }
  for (const side of [-1, 1]) {
    for (let column = 0; column < SCREEN_COLUMNS; column += 1) {
      const isEdge = (row: number) =>
        row < SCREEN_ROWS &&
        isSolid(column, row) &&
        !isStone(column + side, row)
      for (let row = 0; row < SCREEN_ROWS; row += 1) {
        if (!isEdge(row) || isEdge(row - 1)) continue
        let to = row
        while (isEdge(to)) to += 1
        const x = side < 0 ? column * CELL + 2 : (column + 1) * CELL - 10
        sheet.cut(box(x, row * CELL, 8, (to - row) * CELL), {
          ...rim,
          cut: strips(Math.PI / 2, 74),
        })
      }
    }
  }
}

const MOST_ROSE = 2.6
const LEAST_ROSE = 1.4
/** So much of the stone around it stays plain. */
const ROSE_EDGE = 1

/** Finds the places for blind windows, wherever stone is thick, in cells. */
const findRoses = ({ isSolid }: Cells) => {
  const places: { x: number; y: number; reach: number }[] = []
  /** Whether there is stone, and nothing else, so far around a place. */
  const isThick = (x: number, y: number, reach: number) => {
    const far = reach + ROSE_EDGE
    for (let row = Math.floor(y - far); row < y + far; row += 1) {
      for (let column = Math.floor(x - far); column < x + far; column += 1) {
        if (!isSolid(column, row)) return false
      }
    }
    return true
  }
  for (let y = 0; y <= SCREEN_ROWS; y += 0.5) {
    for (let x = 0; x <= SCREEN_COLUMNS; x += 0.5) {
      const inside = Math.min(x, y, SCREEN_COLUMNS - x, SCREEN_ROWS - y) - 0.4
      let reach = Math.min(MOST_ROSE, inside)
      while (reach >= LEAST_ROSE && !isThick(x, y, reach)) reach -= 0.2
      if (reach >= LEAST_ROSE) places.push({ x, y, reach })
    }
  }
  const aside = ({ x }: { x: number }) => Math.abs(x - SCREEN_COLUMNS / 2)
  places.sort((a, b) => b.reach - a.reach || aside(a) - aside(b))
  const chosen: typeof places = []
  for (const place of places) {
    const isFree = chosen.every(
      ({ x, y, reach }) =>
        Math.hypot(x - place.x, y - place.y) > reach + place.reach + 0.9,
    )
    if (isFree) chosen.push(place)
  }
  return chosen
}

/** Bright gold on all that can be stood on. */
const LIP = {
  colors: GOLD,
  light: 1.02,
  unlit: 0.86,
  inner: 3.2,
  lead: 5,
  even: 0.4,
}
const LIP_TOP = 2
const LIP_HEIGHT = 15

const cutLips = (sheet: Sheet, cells: Cells) => {
  const { isStone, at } = cells
  const tops = cells.stretches(
    (column, row) =>
      row > 0 &&
      at(column, row) === "solid" &&
      !isStone(column, row - 1) &&
      at(column, row - 1) !== "spikes",
  )
  for (const { from, to, row } of tops) {
    const left =
      from * CELL -
      (isStone(from - 1, row) || isStone(from - 1, row - 1) ? 0 : 7)
    const right = to * CELL + (isStone(to, row) || isStone(to, row - 1) ? 0 : 7)
    const y = row * CELL + LIP_TOP
    sheet.cut(box(left, y, right - left, LIP_HEIGHT), {
      ...LIP,
      cut: strips(0, 60),
    })
  }
}

/** Whether a platform is nothing that a room has a word for. */
type IsPlain = (column: number, row: number) => boolean

/** Free platforms hang on two chains, from the first thing above them. */
const hangPlatforms = (
  { at, isSolid, stretches }: Cells,
  isPlain: IsPlain,
): Chain[] =>
  stretches(
    (column, on) => at(column, on) === "platform" && isPlain(column, on),
  ).flatMap(({ from, to, row }) => {
    if (isSolid(from - 1, row) || isSolid(to, row)) return []
    // One that goes on in the next screen has its other chain there.
    const ends = [from * CELL + 26, to * CELL - 26]
    const own = ends.filter((x) => x >= 0 && x < WIDTH)
    return own.map((x) => {
      const column = Math.floor(x / CELL)
      let above = row - 1
      while (at(column, above) === "empty") above -= 1
      const roof = roofIn(at(column, above) ?? "solid")
      if (roof) {
        const [left, right] = roof
        const top = above * CELL + left + (right - left) * (x / CELL - column)
        return { x, top, bottom: row * CELL + 4 }
      }
      const under = isSolid(column, above) ? 0 : 20
      return { x, top: (above + 1) * CELL + under, bottom: row * CELL + 4 }
    })
  })

const cutPlatforms = (sheet: Sheet, cells: Cells, isPlain: IsPlain) => {
  const { isSolid, at } = cells
  for (const { from, to, row } of cells.stretches(
    (column, on) => at(column, on) === "platform",
  )) {
    const left = from * CELL
    const right = to * CELL
    const y = row * CELL
    const isFree = !isSolid(from - 1, row) && !isSolid(to, row)
    if (isFree && isPlain(from, row)) {
      const middle = (left + right) / 2
      sheet.cut(
        [
          left + 3,
          y + 14,
          right - 3,
          y + 14,
          right - 22,
          y + 33,
          middle,
          y + 43,
          left + 22,
          y + 33,
        ],
        {
          colors: SEA,
          light: 0.72,
          unlit: 0.7,
          cut: strips(0, 46),
          inner: 3.2,
        },
      )
    }
    const over = isFree ? 7 : 0
    sheet.cut(box(left - over, y + LIP_TOP, right - left + over * 2, 14), {
      ...LIP,
      cut: strips(0, 60),
    })
  }
}

const cutSpikes = (sheet: Sheet, cells: Cells) => {
  for (const { from, to, row } of cells.stretches(
    (column, on) => cells.at(column, on) === "spikes",
  )) {
    const bottom = (row + 1) * CELL
    sheet.cut(box(from * CELL, bottom - 12, (to - from) * CELL, 12), {
      colors: ["#5a1c44"],
      light: 0.5,
      unlit: 0.8,
      lead: 4,
    })
    for (let i = 0; i < (to - from) * 3; i += 1) {
      const x = from * CELL + 10 + i * 20
      const tip = bottom - 38 - scatter(i, row + from) * 10
      const lean = x + (scatter(i, 7) - 0.5) * 8
      sheet.cut([x - 10, bottom, lean, tip, x + 10, bottom], {
        colors: ROSE,
        light: 1.05,
        unlit: 0.9,
        cut: (px) => (px < x ? 0 : 1),
        inner: 2.2,
        lead: 4,
      })
      // Red is as dark as the wall for some eyes, and a pale tip isn't for any.
      const down = tip + 17
      const half = (10 * (down - tip)) / (bottom - tip)
      const middle = lean + ((x - lean) * (down - tip)) / (bottom - tip)
      sheet.cut([middle - half, down, lean, tip, middle + half, down], {
        colors: ["#fff0d4"],
        light: 1.5,
        unlit: 1,
        lead: 3,
      })
    }
  }
}

/** The way out, a little lighter than the wall. */
const cutDoors = (sheet: Sheet, doors: readonly Box[]) => {
  const way = {
    colors: ["#4a9ab8", "#57a8b0", "#4a86bc"],
    light: 0.52,
    unlit: 0.85,
    lead: 5,
  }
  for (const { left, right, top, bottom } of doors) {
    for (let y = top; y < bottom; y += CELL) {
      // One in the floor or in the ceiling is a single row of cells.
      const wide = bottom - top > CELL ? CELL : right - left
      for (let x = left; x < right; x += wide) {
        sheet.cut(box(x, y, wide, CELL), {
          ...way,
          cut: shards(38, (y + x) / CELL),
        })
      }
    }
  }
}

const LAMPS = 2
/** Near the floor a lamp would look like something to hit. */
const LOWEST_LAMP_ROW = 8

/** Hangs lamps from the ceiling, where nothing else is. */
const placeLamps = (
  cells: Cells,
  seed: number,
  isTaken: (x: number) => boolean,
): Lamp[] => {
  const free: { column: number; top: number }[] = []
  for (let column = 2; column < SCREEN_COLUMNS - 2; column += 1) {
    if (isTaken((column + 0.5) * CELL)) continue
    let top = 0
    while (top < SCREEN_ROWS && cells.isSolid(column, top)) top += 1
    const isOpen = [-1, 0, 1].every((aside) =>
      [0, 1, 2, 3].every(
        (down) => cells.at(column + aside, top + down) === "empty",
      ),
    )
    if (top > 0 && top <= LOWEST_LAMP_ROW && isOpen) free.push({ column, top })
  }
  free.sort((a, b) => scatter(a.column, seed) - scatter(b.column, seed))
  const lamps: Lamp[] = []
  for (const { column, top } of free) {
    const x = (column + 0.5) * CELL
    if (lamps.length === LAMPS) break
    if (lamps.some((lamp) => Math.abs(lamp.x - x) < 420)) continue
    const y = top * CELL + 104 + scatter(column, seed + 1) * 40
    lamps.push({ x, y, top: top * CELL })
  }
  return lamps
}

/** Cuts go on from one screen of a room to the next. */
const from =
  ({ column, row }: Screen, cut: Cut): Cut =>
  (x, y) =>
    cut(x + column * WIDTH, y + row * HEIGHT)

/** What is cut in pixels of the whole room goes where it is seen in this screen. */
const inScreen = ({ column, row }: Screen, cut: Cutter): Cutter => {
  const [left, top] = [column * WIDTH, row * HEIGHT]
  return (points, glass) => {
    const moved = points.map((value, i) => value - (i % 2 ? top : left))
    const isSeen = (at: 0 | 1, most: number) => {
      const along = moved.filter((_, i) => i % 2 === at)
      return Math.max(...along) > -CELL && Math.min(...along) < most + CELL
    }
    if (!isSeen(0, WIDTH) || !isSeen(1, HEIGHT)) return
    const { light, cut: panes } = glass
    cut(moved, {
      ...glass,
      ...(panes && { cut: (x, y) => panes(x + left, y + top) }),
      ...(typeof light === "function" && {
        light: (x: number, y: number) => light(x + left, y + top),
      }),
    })
  }
}
const placeIn = ({ column, row }: Screen, { x, y }: Place): Place => ({
  x: x - column * WIDTH,
  y: y - row * HEIGHT,
})

/** Lays out all the glass of a screen. */
export const cutRoom = (plan: RoomPlan): RoomGlass => {
  const { grid, screen, doors, seed, window, name, looks } = plan
  const character: Character = (name && characters[name]) ?? {}
  const sheet = createSheet(WIDTH, HEIGHT)
  const cells = createCells(grid, screen)
  /** The room's ledges and great things, from the corner of this screen. */
  const own: Ledge[] = (looks?.ledges ?? []).map((ledge) => ({
    ...ledge,
    column: ledge.column - screen.column * SCREEN_COLUMNS,
    row: ledge.row - screen.row * SCREEN_ROWS,
  }))
  const great = (looks?.greats ?? []).map(({ word, box: place }) => ({
    word,
    x: place.left - screen.column * WIDTH,
    y: place.top - screen.row * HEIGHT,
    width: place.right - place.left,
    height: place.bottom - place.top,
  }))
  const hasSlabs = character.hasSlabs ?? true
  const isPlain: IsPlain = (column, row) =>
    hasSlabs &&
    !own.some(
      (ledge) =>
        ledges[ledge.word] &&
        ledge.row === row &&
        column >= ledge.column &&
        column < ledge.column + ledge.length,
    )
  const hasStairs = looks?.slopes === "stairs"
  const hues =
    character.hues ?? HUES[Math.floor(scatter(seed, 1) * HUES.length)]
  const hasWindow = character.window !== null
  const picture: Picture = windows[character.window ?? window]
  const isHidden = (column: number, row: number) =>
    great.some(
      ({ x, y, width, height }) =>
        (column + 1) * CELL > x &&
        column * CELL < x + width &&
        (row + 1) * CELL > y &&
        row * CELL < y + height,
    )
  const found = findWindowPlace(cells, picture, seed, isHidden)
  const shine = character.shine && placeIn(screen, character.shine)
  const place = shine ? { ...found, x: shine.x } : found
  const middleY = shine?.y ?? place.y - (picture.height * place.scale) / 2
  const cutOwn = inScreen(screen, sheet.cut)
  /** The wall is lightest around the window. */
  const wallLight = (x: number, y: number) =>
    0.27 +
    0.2 * Math.exp(-((x - place.x) ** 2 / 420000 + (y - middleY) ** 2 / 200000))

  sheet.cut(box(0, 0, WIDTH, HEIGHT), {
    colors: hues.wall,
    light: wallLight,
    unlit: 0.62,
    cut: from(screen, shards(118, seed)),
    inner: 2,
  })

  const halfWindow = hasWindow ? (picture.width * place.scale) / 2 + 50 : 0
  const bays = findBays(
    cells,
    (x, y) =>
      Math.abs(x - place.x) < halfWindow &&
      Math.abs(y - middleY) < (picture.height * place.scale) / 2 + 40,
  )
  if (character.hasNave ?? true) {
    cutNave({
      cut: (points, glass) => sheet.cut(points, { unlit: 0.62, ...glass }),
      hues,
      seed: Math.floor(scatter(seed, 2) * 997),
      bays,
      light: wallLight,
    })
  }
  if (hasWindow) cutWindow(sheet, picture, found)
  for (const { word, x, y, width, height } of great) {
    greats[word]?.({
      cut: sheet.cutterAt({ x, y, scale: 1 }),
      hues,
      seed,
      width,
      height,
    })
  }
  character.back?.(receding(cutOwn), seed)
  const { boards = PALE_WOOD } = character
  if (!hasSlabs && boards) {
    for (const { from, to, row } of cells.stretches(
      (column, on) => cells.at(column, on) === "platform",
    )) {
      if (own.some((one) => one.row === row && one.column === from)) continue
      ledge(sheet.cut, [from, to, row], { colors: boards })
    }
  }
  character.holds?.(cutOwn, seed)

  cutDoors(sheet, doors)
  const chains = hangPlatforms(cells, isPlain)
  const lamps =
    character.hasLamps === false
      ? []
      : placeLamps(
          cells,
          seed,
          (x) =>
            Math.abs(x - place.x) < halfWindow ||
            chains.some((chain) => Math.abs(x - chain.x) < 50),
        )
  cutSpikes(sheet, cells)
  cutStone(sheet, cells, screen, hasStairs, character)
  for (const { x, y, reach } of (character.hasRoses ?? true)
    ? findRoses(cells)
    : []) {
    cutBlindRose({
      cut: sheet.cut,
      hues,
      seed,
      x: x * CELL,
      y: y * CELL,
      reach: reach * CELL,
    })
  }
  for (const { word, column, row, length } of own) {
    ledges[word]?.({
      cut: sheet.cut,
      hues,
      seed: seed + column * 7 + row,
      x: column * CELL,
      y: row * CELL,
      width: length * CELL,
      isHeld: [
        cells.isSolid(column - 1, row),
        cells.isSolid(column + length, row),
      ],
    })
  }
  cutPlatforms(sheet, cells, isPlain)
  cutLips(sheet, cells)
  cutSlants(sheet, cells.at, {
    lip: LIP,
    rim: RIM_GLASS,
    lipTop: LIP_TOP,
    lipHeight: LIP_HEIGHT,
    hasStairs,
  })
  character.front?.(lifting(cutOwn), seed)

  // From one side, so that the beams cross the wall beside the window.
  const side = scatter(seed, 3) < 0.5 ? -1 : 1
  const aside = side * (480 + scatter(seed, 4) * 320)
  return {
    sheet,
    sun: (character.sun && placeIn(screen, character.sun)) ?? {
      x: place.x + aside,
      y: -420,
    },
    window: { x: place.x, y: middleY },
    lamps,
    chains,
  }
}
