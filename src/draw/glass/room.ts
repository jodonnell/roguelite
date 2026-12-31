import { CELL, type Grid, SCREEN_COLUMNS, SCREEN_ROWS } from "@/src/sim/grid"
import type { Box } from "@/src/sim/body"
import type { Screen } from "@/src/sim/rooms/template"
import { bricks, type Cut, shards, strips } from "./cuts"
import { scatter } from "./noise"
import { arch, box, ellipse, lancet, type Spans, spansOf } from "./shapes"
import { createSheet, type Sheet } from "./sheet"
import { cutNave, HUES } from "./walls"
import { type WindowName, windows } from "./windows"
import type { Picture } from "./windows/picture"

export const WIDTH = SCREEN_COLUMNS * CELL
export const HEIGHT = SCREEN_ROWS * CELL

type Place = Readonly<{ x: number; y: number }>

export type RoomGlass = Readonly<{
  sheet: Sheet
  /** The light comes from here. It is above the room. */
  sun: Place
  /** Lamps that hang in it, and burn from the start. */
  lamps: readonly Place[]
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
}>

const GOLD = ["#ffd564", "#ffc23e", "#ffe08a", "#f5ae32"]
const STONE = ["#282355", "#312662", "#232c59", "#392a5e"]
const RIM = ["#7a6cc0", "#6a72c4", "#8a6cb8"]
const SEA = ["#1f9a94", "#2fb5a0", "#1a7f92"]
const ROSE = ["#e8405f", "#f0607a", "#c92c55"]
const AMBER = ["#ff9a2e", "#ffb84a", "#ff7f2a"]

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
  return { at, isSolid, stretches }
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
const findWindowPlace = (cells: Cells, picture: Picture, seed: number) => {
  let best = { x: 0, y: 0, scale: 0, ceiling: 0, worth: -Infinity }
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
        if (cell === "solid") covered += 1.15
        else if (cell !== "empty") covered += 0.35
      }
    }
    const aside = Math.abs(middle - SCREEN_COLUMNS / 2) / SCREEN_COLUMNS
    const worth =
      scale * (1 - covered / all) -
      aside * 0.35 +
      scatter(middle * 2, seed) * 0.12
    if (worth <= best.worth) return
    const y = (floor + 1) * CELL - 44
    best = { x: middle * CELL, y, scale, ceiling, worth }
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

const cutStone = (sheet: Sheet, cells: Cells, screen: Screen) => {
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
  const rows = Array.from({ length: SCREEN_ROWS }, (_, row) =>
    cells
      .stretches((column, at) => at === row && isSolid(column, row))
      .flatMap(({ from, to }) => [from * CELL, to * CELL]),
  )
  const spans: Spans = {
    top: 0,
    bottom: HEIGHT,
    at: (y) => rows[Math.floor(y / CELL)] ?? [],
  }
  sheet.lay(spans, {
    colors: STONE,
    light: (x, y) => [0, 0.5, 0.34, 0.24, 0.18][depthAt(x, y)],
    unlit: 0.72,
    cut: from(screen, bricks(118, CELL, 5)),
    inner: 3.4,
    lead: 7,
  })
  // A pale edge below and at the sides, so that stone is told from the wall.
  const rim = { colors: RIM, light: 0.5, unlit: 0.75, inner: 2.4, lead: 4 }
  const runs = cells.stretches(
    (column, row) => isSolid(column, row) && !isSolid(column, row + 1),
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
        !isSolid(column + side, row)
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
  const { isSolid, at } = cells
  const tops = cells.stretches(
    (column, row) =>
      row > 0 &&
      at(column, row) === "solid" &&
      !isSolid(column, row - 1) &&
      at(column, row - 1) !== "spikes",
  )
  for (const { from, to, row } of tops) {
    const left = from * CELL - (isSolid(from - 1, row) ? 0 : 7)
    const right = to * CELL + (isSolid(to, row) ? 0 : 7)
    const y = row * CELL + LIP_TOP
    sheet.cut(box(left, y, right - left, LIP_HEIGHT), {
      ...LIP,
      cut: strips(0, 60),
    })
  }
}

const cutPlatforms = (sheet: Sheet, cells: Cells) => {
  const { isSolid, at } = cells
  for (const { from, to, row } of cells.stretches(
    (column, on) => at(column, on) === "platform",
  )) {
    const left = from * CELL
    const right = to * CELL
    const y = row * CELL
    const isFree = !isSolid(from - 1, row) && !isSolid(to, row)
    if (isFree) {
      for (const x of [left + 26, right - 26]) {
        const column = Math.floor(x / CELL)
        let top = row - 1
        while (top >= 0 && at(column, top) === "empty") top -= 1
        const start = (top + 1) * CELL + (at(column, top) === "solid" ? 8 : 26)
        for (let link = start; link < y - 14; link += 32) {
          sheet.cut(ellipse(x, link + 15, 5, 13, 10), {
            colors: ["#b8822c", "#a87428"],
            light: 0.5,
            unlit: 0.62,
            lead: 2.8,
          })
        }
      }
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

/** Hangs lamps from the ceiling, where nothing else is. */
const cutLamps = (
  sheet: Sheet,
  cells: Cells,
  seed: number,
  isTaken: (x: number) => boolean,
): Place[] => {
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
    if (top > 0 && isOpen) free.push({ column, top })
  }
  free.sort((a, b) => scatter(a.column, seed) - scatter(b.column, seed))
  const lamps: Place[] = []
  for (const { column, top } of free) {
    const x = (column + 0.5) * CELL
    if (lamps.length === LAMPS) break
    if (lamps.some((lamp) => Math.abs(lamp.x - x) < 420)) continue
    const y = top * CELL + 104 + scatter(column, seed + 1) * 40
    for (let link = top * CELL + 4; link < y - 56; link += 28) {
      sheet.cut(ellipse(x, link + 12, 4.5, 11, 10), {
        colors: ["#b8822c"],
        light: 0.55,
        unlit: 0.8,
        lead: 2.6,
      })
    }
    sheet.cut(
      [-15, -42, 15, -42, 29, -8, 14, 30, -14, 30, -29, -8].map(
        (value, i) => value + (i % 2 ? y : x),
      ),
      {
        colors: AMBER,
        light: 1.15,
        unlit: 1,
        cut: strips(0, 15),
        inner: 2.8,
      },
    )
    sheet.cut(box(x - 18, y - 52, 36, 11), {
      colors: GOLD,
      light: 0.75,
      unlit: 0.9,
      lead: 4,
    })
    lamps.push({ x, y })
  }
  return lamps
}

/** Cuts go on from one screen of a room to the next. */
const from =
  ({ column, row }: Screen, cut: Cut): Cut =>
  (x, y) =>
    cut(x + column * WIDTH, y + row * HEIGHT)

/** Lays out all the glass of a screen. */
export const cutRoom = (plan: RoomPlan): RoomGlass => {
  const { grid, screen, doors, seed, window: name } = plan
  const sheet = createSheet(WIDTH, HEIGHT)
  const cells = createCells(grid, screen)
  const hues = HUES[Math.floor(scatter(seed, 1) * HUES.length)]
  const picture: Picture = windows[name]
  const place = findWindowPlace(cells, picture, seed)
  const middleY = place.y - (picture.height * place.scale) / 2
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

  const halfWindow = (picture.width * place.scale) / 2 + 50
  const bays = [
    [CELL, place.x - halfWindow],
    [place.x + halfWindow, WIDTH - CELL],
  ].flatMap(([left, right]) => {
    const count = Math.floor((right - left) / 200)
    const width = (right - left) / count
    return Array.from({ length: count }, (_, i) => ({
      x: left + (i + 0.5) * width,
      width,
    }))
  })
  cutNave({
    cut: (points, glass) => sheet.cut(points, { unlit: 0.62, ...glass }),
    hues,
    seed: Math.floor(scatter(seed, 2) * 997),
    bays,
    floor: place.y + 44,
    ceiling: place.ceiling * CELL,
    light: wallLight,
  })
  cutWindow(sheet, picture, place)

  cutDoors(sheet, doors)
  const lamps = cutLamps(
    sheet,
    cells,
    seed,
    (x) => Math.abs(x - place.x) < halfWindow,
  )
  cutSpikes(sheet, cells)
  cutStone(sheet, cells, screen)
  cutPlatforms(sheet, cells)
  cutLips(sheet, cells)

  // From one side, so that the beams cross the wall beside the window.
  const side = scatter(seed, 3) < 0.5 ? -1 : 1
  const aside = side * (480 + scatter(seed, 4) * 320)
  return { sheet, sun: { x: place.x + aside, y: -420 }, lamps }
}
