import { moods, type MoodName } from "@/src/draw/moods"
import type { Mood } from "@/src/draw/moods/mood"
import { CELL, type Grid } from "@/src/sim/grid"
import type { RoomName } from "@/src/sim/rooms"
import type { Plan } from "@/src/sim/rooms/template"
import {
  atTwilight,
  atticMood,
  cutRafters,
  cutSwags,
  eveningOf,
  inDusk,
  isAttic,
  LOW_SUN,
} from "./attic"
import { type Cells, createCells, isSlant } from "./cells"
import { characters } from "./characters"
import type { Character } from "./characters/character"
import { ledge } from "./characters/holding"
import { shards } from "./cuts"
import { cutDeck, cutDeckEdge } from "./decks"
import { cutWays, lanternsOf, type Way } from "./doors"
import { type Footing, planFootings } from "./footing"
import { cutFront } from "./front"
import { greats } from "./greats"
import { cutHall } from "./hall"
import { atNight, createTally, cutHomeWindows, frontOf, nightly } from "./homes"
import { layerArea, type LayerName, toLayer, toRoom } from "./layers"
import { scatter } from "./noise"
import {
  arch,
  box,
  ellipse,
  lancet,
  limb,
  type Points,
  spansOf,
} from "./shapes"
import { places } from "./places"
import { lifting, receding } from "./recede"
import type { Place } from "./places/place"
import { createSheet, type Glass, type Cutter, type Sheet } from "./sheet"
import { cutLips, cutStone } from "./stone"
import { type Bay, cutWall } from "./wall"
import { type WindowName, windows } from "./windows"
import type { Picture } from "./windows/picture"

type Spot = Readonly<{ x: number; y: number }>
/** `top` is where it hangs from. */
export type Lamp = Spot & Readonly<{ top: number; isGreen?: boolean }>
export type Chain = Readonly<{ x: number; top: number; bottom: number }>
export type Lantern = Spot & Readonly<{ color: string }>
/** A platform that comes and goes: `leaves.ts` draws it. */
type LeafPlace = Readonly<{ column: number; row: number; length: number }>

export type RoomGlass = Readonly<{
  /** One behind the other: see `layers.ts`. */
  sheets: Readonly<Record<LayerName, Sheet>>
  /** The light comes from here. It is above the room. */
  sun: Spot
  /** The middle of the window, where it is in the room. */
  window: Spot
  /** Lamps that hang in it, and burn from the start. */
  lamps: readonly Lamp[]
  chains: readonly Chain[]
  /** The lanterns at the ways out, and the color of their light. */
  lanterns: readonly Lantern[]
}>

/** What a room is painted from: the same makes the same. */
export type RoomPlan = Readonly<{
  grid: Grid
  leaves: readonly LeafPlace[]
  ways: readonly Way[]
  /** What is to be seen in it as more than a platform or a ramp. */
  looks?: Pick<Plan, "ledges" | "greats" | "slopes">
  seed: number
  window: WindowName
  mood: MoodName
  /** Whose sky is outside. It is that of its mood, if it says nothing. */
  outside?: MoodName
  /** The part of the castle that it shows, but for the hall of its lord. */
  home?: number
  /** Which room it is, if it has a character of its own. */
  name?: RoomName
}>

/** The front of what one stands on, wherever a room says nothing else. */
const PALE_WOOD = ["#a8765c", "#b48266", "#9c6c56", "#ba8a6a"]

const outlineOf = ({ shape, width, height }: Picture, grow = 0) => {
  const w = width + grow * 2
  if (shape === "rose") return ellipse(0, -height / 2, w / 2, w / 2, 60)
  const outline = shape === "arch" ? arch : lancet
  return outline(0, grow, w, height + grow * 2)
}

/** A window may be smaller than there is room for, to be seen whole. */
const SIZES = [1, 0.8, 0.6]
const MOST_SCALE = 1.06
/** Smaller than this it looks like a badge, and not like a window. */
const LEAST_SCALE = 0.5

/** The open stretches in a column, between one stone and another. */
const openingsIn = (cells: Cells, column: number) => {
  const found: { ceiling: number; floor: number }[] = []
  // A door in the floor begins below this row, and windows end above it.
  const lowest = cells.rows - 3
  let ceiling = 1
  for (let row = 1; row <= lowest + 1; row += 1) {
    if (row <= lowest && !cells.isStone(column, row)) continue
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
  isEven = false,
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
    if (middle - half < 1.2 || middle + half > cells.columns - 1.2) return
    let covered = 0
    let all = 0
    const top = floor + 1 - Math.ceil((picture.height * scale) / CELL)
    for (let row = top; row <= floor; row += 1) {
      for (let at = Math.ceil(middle - half); at < middle + half; at += 1) {
        const cell = cells.at(at, row)
        all += 1
        if (cell === "solid" || isSlant(cell) || isHidden(at, row))
          covered += 1.9
        else if (cell !== "empty") covered += 0.55
      }
    }
    const aside = Math.abs(middle - cells.columns / 2) / cells.columns
    const worth =
      scale * (1 - covered / all) -
      aside * 0.35 +
      scatter(middle * 2, seed) * 0.12
    if (worth <= best.worth) return
    const y = (floor + 1) * CELL - 44
    best = { x: middle * CELL, y, scale, worth }
  }
  const middles = isEven
    ? [cells.columns / 2]
    : Array.from({ length: (cells.columns - 6) * 2 + 1 }, (_, i) => 3 + i / 2)
  for (const middle of middles) {
    for (const opening of openingsIn(cells, Math.floor(middle))) {
      for (const size of SIZES) tryPlace(middle, opening, size)
    }
  }
  if (best.scale >= LEAST_SCALE) return best
  best.worth = -Infinity
  for (const middle of middles) {
    tryPlace(middle, { ceiling: 1, floor: cells.rows - 3 }, 1)
  }
  return best
}

/** Lower than this there is no room for anything on the wall. */
const LEAST_BAY_ROWS = 3
const MOST_BAY_COLUMNS = 6
const LEAST_BAY_COLUMNS = 3

/** Parts the wall that is seen into bays, over and under each floor. */
const findBays = (
  cells: Cells,
  isTaken: (x: number, y: number) => boolean,
): Bay[] => {
  /** The stretches of columns that are open from one row to another. */
  const parts: { from: number; to: number; ceiling: number; floor: number }[] =
    []
  for (let column = 1; column < cells.columns - 1; column += 1) {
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
  mood: Mood,
  place: Spot & Readonly<{ scale: number }>,
) => {
  const { x, y, scale } = place
  const { width, height } = picture
  const cutFrame = receding(sheet.cutterAt({ x, y, scale }))
  cutFrame(outlineOf(picture, 26), {
    colors: mood.column,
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
  const cutPicture = receding(sheet.cutterAt({ x, y, scale, clip }))
  picture.draw(
    (points, glass) =>
      cutPicture(points, {
        ...WINDOW_GLASS,
        ...glass,
        light: calmed(glass.light, scale),
      }),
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
/** How high over its foot a window is calmer, for whoever stands before it. */
const CALM = { all: 150, none: 330, light: 0.66 }
const calmed =
  (light: Glass["light"] = 0.5, scale: number): Glass["light"] =>
  (x, y) => {
    const part = Math.max(
      0,
      Math.min(1, (-y * scale - CALM.all) / (CALM.none - CALM.all)),
    )
    const own = typeof light === "number" ? light : light(x, y)
    return own * (CALM.light + (1 - CALM.light) * part)
  }
const WINDOW_GLASS = { unlit: 0.24, shines: true, lead: 5.5, inner: 3 }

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
  for (let column = 2; column < cells.columns - 2; column += 1) {
    if (isTaken((column + 0.5) * CELL)) continue
    let top = 0
    while (top < cells.rows && cells.isStone(column, top)) top += 1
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
    const from = cells.edgeAt(x, top - 1, false)
    const y = top * CELL + 104 + scatter(column, seed + 1) * 40
    lamps.push({ x, y, top: from })
  }
  return lamps
}

/** The ropes of all platforms that hang on some. */
const ropesOf = (footings: readonly Footing[]): Chain[] =>
  footings.flatMap(({ hold, row, anchors }) =>
    hold === "ropes"
      ? anchors.map(({ x, y }) => ({ x, top: y, bottom: row * CELL + 4 }))
      : [],
  )

/** Pages are pegged to threads, which stay when a page is gone. */
const cutThreads = (
  sheet: Sheet,
  cells: Cells,
  mood: Mood,
  leaves: RoomPlan["leaves"],
) => {
  for (const { column, row, length } of leaves) {
    const y = row * CELL
    for (const x of [column * CELL + 18, (column + length) * CELL - 18]) {
      const at = Math.floor(x / CELL)
      let above = row - 1
      while (above >= 0 && cells.at(at, above) === "empty") above -= 1
      const isTied = !cells.isStone(at, above)
      const top = cells.edgeAt(x, above, false) - (isTied ? 26 : 6)
      sheet.cut(limb([x, top, x, y + 4], [1.8]), {
        colors: mood.rim,
        light: 0.5,
        unlit: 0.8,
        lead: 2.6,
      })
      sheet.cut(box(x - 6, y - 14, 12, 26), {
        colors: mood.trinket,
        light: 0.66,
        unlit: 0.8,
        lead: 3.6,
      })
    }
  }
}

/** So far do the walls of a room lean to the night of its part, and its stone. */
const LEANS = { wall: 0.62, stone: 0.5 }

/** A mood as it is in one part of the castle. */
const moodAt = (mood: Mood, home: number | undefined): Mood => {
  if (home === undefined) return mood
  const { wall, column, niche, deep, stone, prop } = mood
  return {
    ...mood,
    wall: atNight(wall, home, LEANS.wall),
    column: atNight(column, home, LEANS.wall),
    niche: atNight(niche, home, LEANS.wall),
    deep: atNight(deep, home, LEANS.wall),
    stone: atNight(stone, home, LEANS.stone),
    prop: atNight(prop, home, LEANS.stone),
  }
}

/** What takes up so much of a room is its far wall, or the sky. */
const FAR_PART = 0.25

/**
 * The great fields that a room cuts for itself go on the sheet of the far wall, so that
 * they are farther away than what stands before them. All is cut in pixels of the room.
 */
const farBehind =
  (
    near: Cutter,
    far: Cutter,
    cells: Cells,
    note: (points: Points, glass: Glass, isFar: boolean) => void,
  ): Cutter =>
  (points, glass) => {
    const reach = (at: 0 | 1) => {
      const along = points.filter((_, i) => i % 2 === at)
      return Math.max(...along) - Math.min(...along)
    }
    const part = (reach(0) * reach(1)) / (cells.width * cells.height)
    note(points, glass, part >= FAR_PART)
    if (part < FAR_PART) return near(points, glass)
    const { cut, light } = glass
    const moved: number[] = []
    for (let i = 0; i < points.length; i += 2) {
      const { x, y } = toLayer("wall", cells, points[i], points[i + 1])
      moved.push(x, y)
    }
    /** Asks for a place of the room what is asked for a place on the sheet. */
    const fromWall =
      <Value>(ask: (x: number, y: number) => Value) =>
      (px: number, py: number) => {
        const { x, y } = toRoom("wall", cells, px, py)
        return ask(x, y)
      }
    far(moved, {
      ...glass,
      ...(cut && { cut: fromWall(cut) }),
      ...(typeof light === "function" && { light: fromWall(light) }),
    })
  }

const tinted =
  (cut: Cutter, { tint }: Place): Cutter =>
  (points, glass) =>
    cut(points, tint(glass))

/** In parts of its full size. Smaller than the last, the window of a part isn't there. */
const FREE_SIZES = [1, 0.85, 0.7, 0.55, 0.45]
/** So much of its worth it loses with each thing before it. */
const HIDDEN = 0.7

/** Where a window is as large and as free as can be, and rather high up. */
const findFreePlace = (
  cells: Cells,
  { width, height }: Picture,
  thingsAt: (column: number, row: number) => number,
  /** Its middle, in cells, if the room says where that is. */
  wanted?: Spot,
) => {
  let best: (Spot & { scale: number }) | null = null
  let most = 0
  const tryPlace = (left: number, top: number, scale: number) => {
    const wide = Math.ceil((width * scale + 60) / CELL)
    const high = Math.ceil((height * scale + 50) / CELL)
    if (top + high > cells.rows - 2 || left + wide > cells.columns) return
    let hidden = 0
    for (let at = 0; at < wide * high; at += 1) {
      const [x, y] = [left + (at % wide), top + Math.floor(at / wide)]
      const cell = cells.at(x, y)
      if (cell === "empty") hidden += thingsAt(x, y) > 0 ? HIDDEN : 0
      else hidden += cell === "platform" ? 0.3 : wide * high
    }
    const worth =
      scale * (1 - hidden / (wide * high)) - (top / cells.rows) * 0.1
    if (worth <= most) return
    most = worth
    const x = wanted?.x ?? left + wide / 2
    best = { x: x * CELL, y: (top + high) * CELL - 20, scale }
  }
  for (const scale of FREE_SIZES) {
    const wide = Math.ceil((width * scale + 60) / CELL)
    const high = Math.ceil((height * scale + 50) / CELL)
    if (wanted) {
      const top = Math.max(1, Math.round(wanted.y - high / 2))
      tryPlace(Math.round(wanted.x - wide / 2), top, scale)
      continue
    }
    for (let top = 1; top < cells.rows; top += 1)
      for (let left = 1; left < cells.columns; left += 1)
        tryPlace(left, top, scale)
  }
  return best as (Spot & { scale: number }) | null
}

/** In cells: a room with glass of its own that shines over so many needs no window. */
const LARGE_SHINE = 20

/** So much of something has to be of stone to look as if it held. */
const LEAST_STONE = 0.4

/**
 * Cuts what a room says is solid. Where there is no stone behind it, one walks or jumps
 * through it: then it steps back, whatever the room wants.
 */
const honest = (cells: Cells, solid: Cutter, air: Cutter): Cutter => {
  const reach = (points: Points, at: 0 | 1) => {
    const along = points.filter((_, i) => i % 2 === at)
    const from = Math.min(...along)
    return { from, size: Math.max(...along) - from }
  }
  const parts = [0.1, 0.3, 0.5, 0.7, 0.9]
  const isOfStone = (points: Points) => {
    const [x, y] = [reach(points, 0), reach(points, 1)]
    const all = parts.flatMap((down) =>
      parts.map((across) =>
        cells.isStone(
          Math.floor((x.from + across * x.size) / CELL),
          Math.floor((y.from + down * y.size) / CELL),
        ),
      ),
    )
    return all.filter(Boolean).length / all.length >= LEAST_STONE
  }
  return (points, glass) => (isOfStone(points) ? solid : air)(points, glass)
}

/** Lays out all the glass of a room. */
export const cutRoom = ({
  grid,
  leaves,
  ways,
  seed,
  window,
  mood: moodName,
  name,
  looks,
  home,
}: RoomPlan): RoomGlass => {
  const cells = createCells(grid)
  const character: Character = (name && characters[name]) ?? {}
  const { hues, hasNave = true, hasSlabs = true, hasLamps = true } = character
  /** Its walls and its stone may be its own. All else is as around it. */
  const painted = {
    ...moods[moodName],
    ...hues,
    stone: character.stone ?? moods[moodName].stone,
  }
  /** What its part is built of, if that is the same in all of its rooms. */
  const built = home === undefined ? undefined : places[home]
  const isSewn = isAttic(home, name)
  const moodOf = (): Mood => {
    if (built) return { ...painted, ...built.colors }
    return isSewn ? atticMood(moods[moodName]) : moodAt(painted, home)
  }
  const mood = moodOf()
  const hasWindow = character.window !== null
  const sheetOf = (layer: LayerName) => {
    const { width, height } = layerArea(layer, cells)
    return createSheet(width, height)
  }
  const sheets = {
    wall: sheetOf("wall"),
    hall: sheetOf("hall"),
    ground: sheetOf("ground"),
    front: sheetOf("front"),
  }
  const picture: Picture = built?.window ?? windows[character.window ?? window]
  const great = (looks?.greats ?? []).filter(({ word }) => greats[word])
  const isAtGreat = (px: number, py: number) =>
    great.some(
      ({ box: { left, right, top, bottom } }) =>
        px > left && px < right && py > top && py < bottom,
    )
  const place = findWindowPlace(
    cells,
    picture,
    seed,
    (column, row) => isAtGreat((column + 0.5) * CELL, (row + 0.5) * CELL),
    character.isEven,
  )
  const half = {
    x: (picture.width * place.scale) / 2,
    y: (picture.height * place.scale) / 2,
  }
  const middle = character.shine ?? { x: place.x, y: place.y - half.y }
  const isAtWindow = (x: number, y: number) =>
    hasWindow &&
    Math.abs(x - middle.x) < half.x + 50 &&
    Math.abs(y - middle.y) < half.y + 40

  // The far wall
  const { wall } = sheets
  const onWall = toLayer("wall", cells, middle.x, middle.y)
  /** It is lightest around the window. */
  const wallLight = (x: number, y: number) =>
    mood.light +
    0.16 *
      Math.exp(-((x - onWall.x) ** 2 / 420000 + (y - onWall.y) ** 2 / 200000))
  const { x, y, width, height } = layerArea("wall", cells)
  const isOpen = (px: number, py: number) => {
    const spot = toRoom("wall", cells, px, py)
    const cell = [Math.floor(spot.x / CELL), Math.floor(spot.y / CELL)] as const
    return cells.at(...cell) === "empty"
  }
  if (built) built.wall({ cut: wall.cut, x, y, width, height, seed, isOpen })
  else if (isSewn) {
    cutSwags(wall.cut, { x, y, width, height }, seed)
    cutRafters(
      receding(wall.cut),
      (px, py) => toLayer("wall", cells, px, py),
      cells,
    )
  } else
    wall.cut(box(x, y, width, height), {
      colors: mood.wall,
      light: wallLight,
      unlit: 0.62,
      cut: shards(118, seed),
      inner: 2,
    })
  const behind = receding(wall.cut)
  if (hasNave && !built && !isSewn) {
    const bays = findBays(cells, isAtWindow).map((bay) => {
      const from = toLayer("wall", cells, bay.x - bay.width / 2, bay.ceiling)
      const to = toLayer("wall", cells, bay.x + bay.width / 2, bay.floor)
      return {
        x: (from.x + to.x) / 2,
        width: to.x - from.x,
        ceiling: from.y,
        floor: to.y,
      }
    })
    cutWall({
      cut: (points, glass) => behind(points, { unlit: 0.62, ...glass }),
      mood,
      seed: Math.floor(scatter(seed, 2) * 997),
      bays,
      light: wallLight,
    })
  }
  if (hasWindow) {
    cutWindow(wall, isSewn ? eveningOf(picture) : picture, mood, {
      ...place,
      x: onWall.x,
      y: onWall.y + half.y,
    })
  }

  const inHall = receding(sheets.hall.cut)
  if (hasNave)
    cutHall({
      cut: (points, glass) => inHall(points, { unlit: 0.62, ...glass }),
      mood,
      seed,
      cells,
      place: (px, py) => toLayer("hall", cells, px, py),
      isTaken: (px, py) => isAtWindow(px, py) || isAtGreat(px, py),
    })

  // The ground
  const { ground } = sheets
  const footings = planFootings(cells, seed)
  const chains = hasSlabs ? ropesOf(footings) : []
  const isLampInWay = (at: number) =>
    Math.abs(at - middle.x) < half.x + 50 ||
    chains.some((chain) => Math.abs(at - chain.x) < 50)
  const isGreen = built?.hasGreenLamps
  const lamps = (hasLamps ? placeLamps(cells, seed, isLampInWay) : []).map(
    (lamp) => ({ ...lamp, isGreen }),
  )
  for (const { word, box: at } of great) {
    greats[word]({
      cut: receding(ground.cutterAt({ x: at.left, y: at.top, scale: 1 })),
      hues: mood,
      seed,
      width: at.right - at.left,
      height: at.bottom - at.top,
    })
  }
  /** What the room calls a platform, if it has a word for it. */
  const wordOf = (from: number, to: number, row: number) =>
    looks?.ledges.find(
      (one) => one.row === row && one.column >= from && one.column < to,
    )?.word
  const tally = createTally(cells)
  /** What a room has for a far wall is left out where its part has one. */
  const far: Cutter = built ? () => {} : wall.cut
  let hasOwnLight = false
  const note: typeof tally.note = (points, glass, isFar) => {
    tally.note(points, glass, isFar)
    const { top, bottom } = spansOf(points)
    const across = points.filter((_, i) => i % 2 === 0)
    const wide = Math.max(...across) - Math.min(...across)
    const size = (wide * (bottom - top)) / CELL ** 2
    if (glass.shines && size > LARGE_SHINE) hasOwnLight = true
  }
  const back = receding(farBehind(ground.cut, far, cells, note))
  const leaning = (cut: Cutter) =>
    home === undefined ? cut : nightly(cut, home)
  const ofPart = () => {
    if (built) return tinted(back, built)
    return isSewn ? atTwilight(back, cells) : leaning(back)
  }
  character.back?.(ofPart(), seed)
  const { windowsAt } = character
  /** The middle of what shines, and where that light comes from. */
  let light: Spot & { sun?: Spot } = { ...middle, sun: character.sun }
  if (built && !hasWindow && !hasOwnLight && windowsAt?.length !== 0) {
    const thingsAt = (column: number, row: number) =>
      isAtGreat((column + 0.5) * CELL, (row + 0.5) * CELL)
        ? 60
        : tally.thingsAt(column, row)
    const spot = findFreePlace(cells, picture, thingsAt, windowsAt?.[0])
    if (spot) {
      const onFarWall = toLayer("wall", cells, spot.x, spot.y)
      const up = (picture.height * spot.scale) / 2
      light = { x: spot.x, y: spot.y - up }
      cutWindow(wall, picture, mood, { ...spot, ...onFarWall })
    }
  }
  // With a nave there are windows enough.
  if (home !== undefined && !built && !hasNave && !hasWindow) {
    const thingsAt = (column: number, row: number) =>
      isAtGreat((column + 0.5) * CELL, (row + 0.5) * CELL)
        ? 60
        : tally.thingsAt(column, row)
    cutHomeWindows(
      home,
      cells,
      { ...tally, thingsAt },
      { wall, ground },
      character.windowsAt,
    )
  }
  const { boards = PALE_WOOD } = character
  if (!hasSlabs && boards) {
    for (const { from, to, row } of footings)
      if (!wordOf(from, to, row))
        ledge(ground.cut, [from, to, row], {
          colors: built?.boards ?? boards,
        })
  }
  const own = (cut: Cutter) => {
    if (built) return tinted(cut, built)
    return isSewn ? inDusk(cut) : cut
  }
  character.holds?.(own(honest(cells, ground.cut, receding(ground.cut))), seed)
  // Those farther up lie in front of what holds those below.
  for (const footing of footings.toReversed()) {
    const { from, to, row } = footing
    const word = wordOf(from, to, row)
    const isOnGreat = great.some(
      ({ box: { left, right, top, bottom } }) =>
        from * CELL > left &&
        to * CELL < right &&
        row * CELL > top + (bottom - top) / 4,
    )
    const about = { cells, mood, seed, footing, word, isOnGreat, hasSlabs }
    cutDeck({ cut: ground.cut, ...about })
  }
  cutThreads(ground, cells, mood, leaves)
  const stone = {
    sheet: ground,
    cells,
    mood,
    seed,
    hasStairs: looks?.slopes === "stairs",
    hasNiches: character.hasRoses ?? true,
    stoneCut: built?.stoneCut ?? character.stoneCut,
    isStraight: built?.isStraight,
    isSewn,
  }
  cutStone(stone)
  character.front?.(
    own(honest(cells, lifting(ground.cut), receding(ground.cut))),
    seed,
  )
  cutLips(stone)
  for (const footing of footings) cutDeckEdge(ground.cut, footing)
  cutWays(ground.cut, mood, ways)

  const front = layerArea("front", cells)
  cutFront(
    sheets.front.cut,
    mood,
    seed,
    front,
    -front.x,
    ways.map((way) => {
      const { left, right, bottom } = way.box
      const top = way.greatHeight ? bottom - way.greatHeight : way.box.top
      const from = toLayer("front", cells, left, top)
      const to = toLayer("front", cells, right, bottom)
      return { left: from.x, right: to.x, top: from.y, bottom: to.y }
    }),
    home === undefined ? undefined : frontOf(home),
  )

  // From one side, so that the beams cross the wall beside the window.
  const side = scatter(seed, 3) < 0.5 ? -1 : 1
  const aside = side * (480 + scatter(seed, 4) * 320) * (isSewn ? LOW_SUN : 1)
  return {
    sheets,
    sun: light.sun ?? {
      x: light.x + aside,
      y: Math.min(-420, light.y - 1000),
    },
    window: { x: light.x, y: light.y },
    lamps,
    chains,
    lanterns: ways
      .filter(({ isShut }) => !isShut)
      .flatMap((way) =>
        lanternsOf(way).map((at) => ({ ...at, color: moods[way.to].way[0] })),
      ),
  }
}
