import type { Box } from "@/src/sim/body"
import type { FurnitureName } from "@/src/sim/furniture"
import {
  CELL,
  type Cell,
  type Grid,
  type Roof,
  type Slope,
  SCREEN_COLUMNS,
  SCREEN_HEIGHT,
  SCREEN_ROWS,
  SCREEN_WIDTH,
} from "@/src/sim/grid"
import type { TrapPlan } from "@/src/sim/traps/trap"

/*
 * A room is drawn as a picture. A screen of it is 32 by 18 marks, and it may be up
 * to 3 screens wide and 3 high:
 *
 *   .  empty            L R T B  a door at the left, right, top or bottom edge
 *   #  solid            @        where a new ringer comes in
 *   -  platform         o $ *    a jar, a chest, a trove that wakes what guards it
 *   0 to 9          what `furniture` says: a piece that can be played with
 *   ^  spikes           others   a foe, by the mark in its file
 *   ~  leaf: a platform that gives way for a while when it is stood on. All
 *      that touch are one. No door may be out of reach without them.
 *
 *   /  \  ground that rises or falls to the right, up to the next cell. Two of them
 *      side by side do it in two cells, for a gentle slope. At its low end the
 *      ground goes on. Right under stone they are a ceiling that slants, with the
 *      air below. Write such a picture with String.raw, or \ is lost.
 *
 *   Any mark that `ledges` has a word for is a platform too, and is drawn as that:
 *      a "shelf", a "beam", whatever the drawing knows. `greats` does the same for
 *      a great thing behind all else, which is as large as the box around all of its
 *      marks. Two of them, in opposite corners, are enough. See src/draw/glass/.
 *
 *   &  whoever lives here, in a nook
 *
 *   %  a part of the room that isn't there, for an L or a ring: whole screens
 *
 * Each side of each screen can have a door, where the room ends there. One that
 * leads nowhere is walled up. Over a door in the floor goes a row of platforms, to
 * stand on. Side doors are three cells high.
 */
export type Kind =
  | "start"
  /** The start for a hero that the family has never sent before. */
  | "trial"
  | "hall"
  | "treasure"
  | "trap"
  | "boss"
  /** It is there only if somebody lives in it now: see `src/sim/folk/`. */
  | "nook"
  /** Only for the first ringer of the family: see `firstCastle.ts`. */
  | "first"
  /**
   * Only found by whoever breaks down a wall, or finds another way in: see
   * `src/sim/secrets/` and `src/sim/hidden/`. Its @ is where that leads, and may hang
   * in the air.
   */
  | "hidden"

/** The mark of whoever lives in a nook. */
export const GUEST_MARK = "&"

type Words = Readonly<Record<string, string>>
/** A picture, and what marks of its own in it are to be drawn as. */
export type Picture = Readonly<{
  picture: string
  ledges?: Words
  greats?: Words
  /** What its slopes are, such as "stairs". */
  slopes?: string
}>

export type RoomTemplate = Picture &
  Readonly<{
    kind: Kind
    /** Its name, and one line of its story. They are shown when one first enters. */
    name?: string
    tale?: string
    /** Which piece of furniture each number in the picture is. */
    furniture?: Readonly<Record<number, FurnitureName>>
    /**
     * Its foes are asleep. Who sleeps lightly wakes when it is hit, or when the hero is
     * down on its floor. In the Fitting Room something else wakes them: `trial.ts`.
     */
    sleeps?: "lightly" | "soundly"
    /** Whether it is out of doors, with nothing but sky over it. */
    isOutside?: boolean
    /**
     * Whether it is so high up that there is only air where its picture has spikes. Who gets
     * there falls off: see `src/sim/falls.ts`.
     */
    isHigh?: boolean
    /** Whether it has no quiet floor for a way home: see `src/sim/homeward.ts`. */
    hasNoWayHome?: boolean
    /** What the castle itself does in it: see `src/sim/traps/`. */
    traps?: readonly TrapPlan[]
  }>

export const trapsOf = ({ traps = [] }: RoomTemplate) => traps

export const isHighUp = ({ isHigh = false }: RoomTemplate) => isHigh

export type Side = "left" | "right" | "top" | "bottom"
export const SIDES: readonly Side[] = ["left", "right", "top", "bottom"]

/** Something that stands in a room: the middle of its feet. */
type Mark = Readonly<{ mark: string; x: number; y: number }>

/** One screen of a room, counted from its top left. */
export type Screen = Readonly<{ column: number; row: number }>

/** A way out, at one side of one of the screens: the cells it takes up in the wall. */
export type Door = Readonly<{ side: Side; screen: Screen; box: Box }>

/** A platform that is drawn as what it says, in cells. */
type Ledge = Readonly<{
  word: string
  column: number
  row: number
  length: number
}>
/** Something great behind all else. */
type Great = Readonly<{ word: string; box: Box }>

export type Plan = Readonly<{
  /** With all doors open. */
  grid: Grid
  /** The screens that are there. */
  screens: readonly Screen[]
  doors: readonly Door[]
  marks: readonly Mark[]
  ledges: readonly Ledge[]
  greats: readonly Great[]
  slopes: string
}>

const CELLS: Record<string, Cell> = {
  "#": "solid",
  "-": "platform",
  "~": "leaf",
  "^": "spikes",
  "%": "solid",
}
const SLOPE_MARKS: Record<
  string,
  Readonly<{ one: Slope; two: readonly [Slope, Slope] }>
> = {
  "/": { one: "up", two: ["upLow", "upHigh"] },
  "\\": { one: "down", two: ["downHigh", "downLow"] },
}
const STONE = ["#", "%", undefined]
/** Which part of a slope a mark is, by its neighbors. */
const slopeAt = (
  rows: readonly string[],
  column: number,
  at: number,
): Slope | Roof | undefined => {
  const row = rows[at]
  const mark = row[column]
  const slope = SLOPE_MARKS[mark]
  if (!slope) return undefined
  const isSame = (aside: number) => row[column + aside] === mark
  const isRoof = STONE.includes(rows[at - 1]?.[column])
  const found = (one: Slope) => (isRoof ? (`roof ${one}` as const) : one)
  if (!isSame(-1) && !isSame(1)) return found(slope.one)
  if (isSame(-1) && isSame(1)) {
    throw new Error(`A slope is one or two cells long: ${row}`)
  }
  return found(slope.two[isSame(-1) ? 1 : 0])
}

const NOT_THERE = "%"
const DOORS: Record<string, Side> = {
  L: "left",
  R: "right",
  T: "top",
  B: "bottom",
}

const WAY: Record<Side, readonly [number, number]> = {
  left: [-1, 0],
  right: [1, 0],
  top: [0, -1],
  bottom: [0, 1],
}
/** How far to go from one screen to the next this way. */
export const wayOf = (side: Side) => WAY[side]

const around = (a: Box, b: Box): Box => ({
  left: Math.min(a.left, b.left),
  right: Math.max(a.right, b.right),
  top: Math.min(a.top, b.top),
  bottom: Math.max(a.bottom, b.bottom),
})

export const screenAt = (x: number, y: number): Screen => ({
  column: Math.floor(x / SCREEN_WIDTH),
  row: Math.floor(y / SCREEN_HEIGHT),
})

export const isSameScreen = (a: Screen, b: Screen) =>
  a.column === b.column && a.row === b.row

export const readPicture = (from: Picture | string): Plan => {
  const {
    picture,
    ledges: ledgeWords = {},
    greats: greatWords = {},
    slopes = "ramp",
  } = typeof from === "string" ? { picture: from } : from
  const rows = picture.trim().split("\n")
  const doors: Door[] = []
  const marks: Mark[] = []
  const ledges: Ledge[] = []
  const greats: Great[] = []
  const isThere = (column: number, row: number) =>
    (rows[row]?.[column] ?? NOT_THERE) !== NOT_THERE

  const readDoor = (side: Side, box: Box) => {
    const [right, down] = WAY[side]
    if (isThere(box.left / CELL + right, box.top / CELL + down)) {
      throw new Error(`The ${side} door isn't at the edge`)
    }
    const screen = screenAt(box.left, box.top)
    const known = doors.findIndex(
      (door) => door.side === side && isSameScreen(door.screen, screen),
    )
    if (known < 0) {
      doors.push({ side, screen, box })
      return
    }
    const { right: end, bottom } = doors[known].box
    if (box.left > end || box.top > bottom) {
      throw new Error(`There are two doors at the ${side} of a screen`)
    }
    doors[known] = { side, screen, box: around(doors[known].box, box) }
  }
  const readLedge = (word: string, column: number, row: number) => {
    const last = ledges.at(-1)
    const goesOn =
      last?.word === word &&
      last.row === row &&
      last.column + last.length === column
    if (goesOn) ledges[ledges.length - 1] = { ...last, length: last.length + 1 }
    else ledges.push({ word, column, row, length: 1 })
  }
  const readGreat = (word: string, box: Box) => {
    const known = greats.findIndex((great) => great.word === word)
    if (known < 0) greats.push({ word, box })
    else greats[known] = { word, box: around(greats[known].box, box) }
  }
  const read = (mark: string, column: number, row: number): Cell => {
    const box: Box = {
      left: column * CELL,
      right: (column + 1) * CELL,
      top: row * CELL,
      bottom: (row + 1) * CELL,
    }
    const slope = slopeAt(rows, column, row)
    if (slope) return slope
    if (ledgeWords[mark]) {
      readLedge(ledgeWords[mark], column, row)
      return "platform"
    }
    if (greatWords[mark]) {
      readGreat(greatWords[mark], box)
      return "empty"
    }
    if (DOORS[mark]) readDoor(DOORS[mark], box)
    else if (mark !== "." && !CELLS[mark]) {
      marks.push({ mark, x: box.left + CELL / 2, y: box.bottom })
    }
    return CELLS[mark] ?? "empty"
  }

  const grid = rows.map((row, y) => [...row].map((mark, x) => read(mark, x, y)))
  const screens = Array.from(
    { length: Math.ceil(rows.length / SCREEN_ROWS) },
    (_, row) =>
      Array.from(
        { length: Math.ceil(rows[0].length / SCREEN_COLUMNS) },
        (__, column) => ({ column, row }),
      ),
  )
    .flat()
    .filter(({ column, row }) =>
      isThere(column * SCREEN_COLUMNS, row * SCREEN_ROWS),
    )
  return { grid, screens, doors, marks, ledges, greats, slopes }
}

/** So far a doorway goes on where a part of the room isn't there. */
const DOORWAY = 2

/** The cells of a room in which only these doors are open. */
export const gridWith = (plan: Plan, open: readonly Door[]): Cell[][] => {
  const grid = plan.grid.map((cells) => [...cells])
  const fill = ({ left, right, top, bottom }: Box, cell: Cell) => {
    for (const cells of grid.slice(Math.max(0, top / CELL), bottom / CELL)) {
      cells.fill(cell, Math.max(0, left / CELL), right / CELL)
    }
  }
  for (const door of plan.doors) {
    const { side, box } = door
    if (!open.includes(door)) {
      fill(box, "solid")
      // The platforms over a door in the floor go with it.
      if (side === "bottom") fill({ ...box, top: box.top - CELL }, "solid")
      continue
    }
    // Beyond the edge of the picture it goes on by itself.
    const [right, down] = WAY[side]
    for (let far = 1; far <= DOORWAY; far += 1) {
      const across = far * right * (box.right - box.left)
      const along = far * down * (box.bottom - box.top)
      const next = {
        left: box.left + across,
        right: box.right + across,
        top: box.top + along,
        bottom: box.bottom + along,
      }
      if (next.right > 0 && next.bottom > 0) fill(next, "empty")
    }
  }
  return grid
}
