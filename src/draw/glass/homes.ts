import type { MoodName } from "@/src/draw/moods"
import { CELL } from "@/src/sim/grid"
import { cutSun } from "./places/attic"
import type { Cells } from "./cells"
import { fan, strips } from "./cuts"
import { mixed } from "./doors"
import { type Shape, shapesOf } from "./homeFronts"
import { toLayer } from "./layers"
import { receding } from "./recede"
import { box, ellipse, lancet, limb, type Points, spansOf } from "./shapes"
import type { Cutter, Glass, Sheet } from "./sheet"

/*
 * What tells one part of the castle from the others in every one of its rooms, whatever
 * the room is itself: the color of its night, what is outside, a window of a shape of
 * its own to see that through, and what hangs and stands nearest to the eye.
 */

type Window = Readonly<{
  /** How much room it needs, in cells. */
  wide: number
  high: number
  /** Around 0, 0, and larger by so many pixels. */
  outline: (grow: number) => Points
  bars: (cut: Cutter, glass: Glass) => void
  /** What is in it, where one doesn't look out at the world. */
  view?: (cut: Cutter) => void
}>
type Home = Readonly<{
  /** All of its rooms lean toward this color, as far as they do. */
  night: string
  frame: readonly string[]
  /** Which mood has the sky and the land outside. */
  outside: MoodName
  window: Window
}>

const c = (cells: number) => cells * CELL

/** The mouth of an oven, with bars like rays. */
const oven: Window = {
  wide: 5,
  high: 4,
  outline(grow) {
    const [w, h] = [c(2) + grow, c(2.7) + grow * 1.6]
    const y = c(1.35) + grow * 0.6
    const top = Array.from({ length: 17 }, (_, i) => {
      const turn = Math.PI + (i / 16) * Math.PI
      return [Math.cos(turn) * w, y - h * 0.3 + Math.sin(turn) * h * 0.7]
    })
    return [-w, y, ...top.flat(), w, y]
  },
  bars(cut, glass) {
    for (const turn of [-0.95, -0.32, 0.32, 0.95]) {
      const [x, y] = [Math.sin(turn), -Math.cos(turn)]
      cut(limb([0, c(1.3), x * c(1.75), c(0.9) + y * c(2)], [4]), glass)
    }
    cut(ellipse(0, c(1.35), c(0.62), c(0.62), 20), glass)
  },
}
/** As slim as a finger on the lips. */
const slim: Window = {
  wide: 4,
  high: 6,
  outline: (grow) =>
    lancet(0, c(2.4) + grow * 0.6, c(2.2) + grow * 2, c(4.8) + grow * 1.8),
  bars(cut, glass) {
    cut(box(-4, -c(2.2), 8, c(4.6)), glass)
    for (const y of [-0.6, 0.5, 1.6]) {
      cut(limb([-c(1.1), c(y), 0, c(y - 0.5), c(1.1), c(y)], [3.5]), glass)
    }
  },
}
/** A bull's eye, as they are in gables. */
const round: Window = {
  wide: 6,
  high: 6,
  outline: (grow) => ellipse(0, 0, c(2.4) + grow, c(2.4) + grow, 36),
  bars(cut, glass) {
    // Aslant, as nobody lands on that
    const end = c(1.7)
    for (const way of [-1, 1])
      cut(limb([-end, way * end, end, -way * end], [7]), glass)
  },
  view: (cut) => cutSun(cut, c(2.4)),
}
/** A hatch in a roof, pushed open. */
const hatch: Window = {
  wide: 6,
  high: 4,
  outline: (grow) => [
    -c(2.5) - grow * 1.3,
    c(1.3) + grow,
    -c(1.5) - grow,
    -c(1.3) - grow,
    c(2.5) + grow * 1.3,
    -c(1.3) - grow,
    c(1.5) + grow,
    c(1.3) + grow,
  ],
  bars(cut, glass) {
    for (const x of [-0.68, 0.68]) {
      cut(limb([c(x - 0.5), c(1.3), c(x + 0.5), -c(1.3)], [5]), glass)
    }
    // The stay that keeps it open
    cut(limb([c(1.9), c(1.4), c(2.3), c(0.2)], [6]), glass)
  },
}
/** An open book, with the evening in place of what was written there. */
const book: Window = {
  wide: 6,
  high: 4,
  outline(grow) {
    const page = (side: 1 | -1) =>
      [
        [0, -1.05],
        [0.45, -1.42],
        [1.2, -1.5],
        [2.3, -1.2],
        [2.3, 1.3],
        [1.2, 1.05],
        [0.45, 1.15],
        [0, 1.45],
      ].map(([x, y]) => [
        side * (c(x) + (x > 0 ? grow : 0)),
        c(y) + (y < 0 ? -grow : grow),
      ])
    return [...page(1), ...page(-1).toReversed()].flat()
  },
  bars(cut, glass) {
    cut(limb([0, -c(1.1), 0, c(1.45)], [8]), glass)
    for (const side of [-1, 1]) {
      for (const y of [-0.55, 0.2]) {
        cut(
          limb(
            [
              side * 8,
              c(y + 0.2),
              side * c(1.1),
              c(y - 0.12),
              side * c(2.3),
              c(y + 0.1),
            ],
            [3],
          ),
          glass,
        )
      }
    }
  },
}

const HOMES: readonly [Home, ...Home[]] = [
  // Embers, and copper that they shine on
  {
    night: "#8a4a1e",
    frame: ["#a8623a", "#b87040", "#965632"],
    outside: "supper",
    window: oven,
  },
  // The blue that comes before sleep
  {
    night: "#2440a8",
    frame: ["#5a68b8", "#6876c4", "#4e5caa"],
    outside: "night",
    window: slim,
  },
  // Old roses, and sheets with the sun behind them
  {
    night: "#a0587c",
    frame: ["#3c6c72", "#44767a", "#346068"],
    outside: "linen",
    window: round,
  },
  // Copper that has been out in the rain
  {
    night: "#0e7a78",
    frame: ["#5aa89c", "#68b4a4", "#4c988e"],
    outside: "tiles",
    window: hatch,
  },
  // The green lamp that they write by, on parchment
  {
    night: "#4a8020",
    frame: ["#d8c49a", "#c8b488", "#e4d2aa"],
    outside: "vellum",
    window: book,
  },
]
export const homeOf = (part: number): Home => HOMES[part % HOMES.length]
export const frontOf = (part: number): readonly [Shape, Shape] =>
  shapesOf(part % HOMES.length)

const lightOf = (color: string) => {
  const [red, green, blue] = [1, 3, 5].map((from) =>
    parseInt(color.slice(from, from + 2), 16),
  )
  return red * 0.3 + green * 0.55 + blue * 0.15
}
/** The same color, as light as another one. */
const asLightAs = (color: string, other: string) => {
  const by = lightOf(other) / Math.max(1, lightOf(color))
  return `#${[1, 3, 5]
    .map((from) =>
      Math.min(255, Math.round(parseInt(color.slice(from, from + 2), 16) * by))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`
}

/** Paper, brass and cloth keep more of their own color than walls do. */
const PALE = { from: 85, by: 60, keeps: 0.75 }

/** Colors as they are in the night of a part: as light as before, and leaning to it. */
export const atNight = (
  colors: readonly string[],
  part: number,
  lean: number,
): readonly string[] => {
  const { night } = homeOf(part)
  return colors.map((color) => {
    const pale = Math.max(
      0,
      Math.min(1, (lightOf(color) - PALE.from) / PALE.by),
    )
    const own = lean * (1 - PALE.keeps * pale)
    return mixed(color, asLightAs(night, color), own)
  })
}

/** So much lean what a room cuts for itself, and the windows in it. */
const LEANS = { things: 0.55, windows: 0.3 }

export const nightly =
  (cut: Cutter, part: number): Cutter =>
  (points, glass) =>
    cut(points, {
      ...glass,
      colors: atNight(
        glass.colors,
        part,
        glass.shines ? LEANS.windows : LEANS.things,
      ),
    })

/** Wider than this it is as good as a wall. */
const WALL_WIDE = 9 * CELL

/** Keeps in mind which cells a room has cut something over, and of what kind that is. */
export const createTally = (cells: Cells) => {
  const count = cells.columns * cells.rows
  const things = new Uint8Array(count)
  const walls = new Uint8Array(count)
  const note = (points: Points, { shines, isHole }: Glass, isFar: boolean) => {
    const spans = spansOf(points)
    const last = Math.min(cells.rows, Math.ceil(spans.bottom / CELL))
    for (
      let row = Math.max(0, Math.floor(spans.top / CELL));
      row < last;
      row += 1
    ) {
      const parts = spans.at((row + 0.5) * CELL)
      for (let i = 0; i < parts.length; i += 2) {
        const [from, to] = [parts[i], parts[i + 1]]
        const until = Math.min(cells.columns, Math.ceil(to / CELL))
        for (
          let at = Math.max(0, Math.floor(from / CELL));
          at < until;
          at += 1
        ) {
          const place = row * cells.columns + at
          // Nobody needs a window in a window.
          if (shines || isHole) things[place] = 60
          else if (to - from <= WALL_WIDE)
            things[place] = Math.min(60, things[place] + 1)
          else if (!isFar) walls[place] = 1
        }
      }
    }
  }
  const at = (column: number, row: number) => row * cells.columns + column
  return {
    /** All that is cut is to be told here, and whether it goes on the far wall. */
    note,
    /** How much there is, as far as a window would hide it. */
    thingsAt: (column: number, row: number) => things[at(column, row)] ?? 0,
    /** Whether something as large as a wall is there, before the far one. */
    isWalled: (column: number, row: number) => walls[at(column, row)] === 1,
  }
}
export type Tally = Pick<
  ReturnType<typeof createTally>,
  "thingsAt" | "isWalled"
>

/** There is one of them to about so many cells, and they are at least so far apart. */
const ONE_IN = 32 * 18
const APART = 13
/** The camera goes on while the wall stays behind: the hole in it is larger by this. */
const SWAY = 130

type Place = Readonly<{ x: number; y: number }>
type Spot = Place & Readonly<{ isWalled: boolean }>
/** More than this is too much to hide. */
const MOST_HIDDEN = 100

/** Where they hide the least of what the room has cut for itself. */
const spotsFor = (
  { wide, high }: Window,
  cells: Cells,
  { thingsAt, isWalled }: Tally,
): Spot[] => {
  const all: (Spot & { worth: number })[] = []
  for (let row = 1; row + high < cells.rows - 1; row += 1) {
    for (let column = 1; column + wide < cells.columns; column += 1) {
      let worth = 0
      let walled = 0
      for (let down = 0; down < high; down += 1) {
        for (let across = 0; across < wide; across += 1) {
          const [x, y] = [column + across, row + down]
          const cell = cells.at(x, y)
          // A ledge may cross its foot, and its middle only where nothing else is left.
          if (cell !== "empty")
            worth +=
              cell === "platform" ? (down < high - 1 ? 14 : 5) : MOST_HIDDEN + 1
          worth += thingsAt(x, y)
          if (isWalled(x, y)) walled += 1
        }
      }
      // It is in one wall or in the other, and not in both.
      if (walled > 0 && walled < wide * high) continue
      // Rather high up, where nobody fights before it.
      const place = { x: column + wide / 2, y: row + high / 2 }
      worth += ((row % 18) / 18) * 12
      all.push({ ...place, isWalled: walled > 0, worth })
    }
  }
  all.sort((a, b) => a.worth - b.worth)
  const found: Spot[] = []
  const count = Math.max(1, Math.round((cells.columns * cells.rows) / ONE_IN))
  for (const { worth, ...spot } of all) {
    if (found.length === count || worth > MOST_HIDDEN) break
    if (
      found.every((one) => Math.hypot(one.x - spot.x, one.y - spot.y) >= APART)
    )
      found.push(spot)
  }
  return found
}

type Sheets = Readonly<Record<"wall" | "ground", Pick<Sheet, "cutterAt">>>

/** Cuts the windows of a part through whatever a room has for walls. */
export const cutHomeWindows = (
  part: number,
  cells: Cells,
  tally: Tally,
  { wall, ground }: Sheets,
  wanted?: readonly Place[],
) => {
  const { window, frame } = homeOf(part)
  const nothing = { colors: ["#000000"], isHole: true, lead: 0 }
  const spots = wanted
    ? wanted.map(({ x, y }) => ({
        x,
        y,
        isWalled: tally.isWalled(Math.floor(x), Math.floor(y)),
      }))
    : spotsFor(window, cells, tally)
  for (const spot of spots) {
    const here = { x: c(spot.x), y: c(spot.y), scale: 1 }
    const there = { ...toLayer("wall", cells, here.x, here.y), scale: 1 }
    if (spot.isWalled) wall.cutterAt(there)(window.outline(SWAY), nothing)
    const cut = receding(
      spot.isWalled ? ground.cutterAt(here) : wall.cutterAt(there),
    )
    cut(window.outline(25), {
      colors: frame,
      light: 0.62,
      unlit: 0.7,
      cut: fan(0, 0, 17),
      lead: 8,
    })
    if (window.view) window.view(cut)
    else cut(window.outline(0), { ...nothing, lead: 7 })
    window.bars(cut, {
      colors: frame,
      light: 0.42,
      unlit: 0.7,
      cut: strips(0, 90),
      lead: 5,
    })
  }
}
