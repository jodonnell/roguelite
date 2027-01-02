import { CELL } from "@/src/sim/grid"
import { type Cut, fan } from "../cuts"
import { mixed } from "../doors"
import { toRoom } from "../layers"
import { scatter } from "../noise"
import { box, ellipse, limb, type Points } from "../shapes"
import { FAR_PART, shareOf } from "../far"
import type { Cutter, Glass } from "../sheet"
import { type Corner } from "../stone"
import type { Picture } from "../windows/picture"
import { windOrgan } from "../windows/windOrgan"
import type { Place, Wall } from "./place"

/*
 * The library at midnight. Everything in it is tall, straight and blue: cases of books go
 * up out of sight, and between them one looks down an aisle where the moon is. Against
 * that there is only the green of its lamps, and a little gold on the spines.
 */

const WOOD = ["#1a2a62", "#1e306c", "#182658"]
const SHADE = ["#0e1740", "#101a48"]
const BOOKS = ["#1c2f6c", "#223878", "#192a60", "#203474"]
const GOLD = ["#d8a63e", "#e0b04a"]
const MIST = ["#4f7ad4", "#5a86de", "#476fc8"]
const GREEN = ["#2fbf78", "#3ccb84", "#28b06e"]

/** From the middle of one case to that of the next, how high a shelf is, and a post. */
const BAY = 430
const SHELF = 290
const POST = 34
/** Of so many bays, one is open: one looks down an aisle there. */
const AISLE_IN = 3
/** From one lamp up to the next. */
const LAMPS_APART = 900

const DIM = { light: 0.5, unlit: 0.52 }
/**
 * In a fight, what is dark here is as light as the books on it, or the tops of those look
 * like ledges. The shelves are seen once the room is won.
 */
const GAP = { light: 0.5, unlit: 0.88 }

/** A lamp with a green shade, too small to land on, and the light on what is under it. */
const lamp = (cut: Cutter, x: number, y: number) => {
  // So little that one sees the light, and not where it ends
  cut([x - 40, y, x + 40, y, x + 120, y + 200, x - 120, y + 200], {
    colors: ["#23527c", "#265a80"],
    light: 0.5,
    unlit: 0.7,
    cut: fan(x, y - 90, 30),
    lead: 0,
    inner: 1.2,
  })
  cut(box(x - 4, y - 66, 8, 40), { ...DIM, colors: GOLD, lead: 3 })
  cut(ellipse(x, y + 2, 20, 11, 16), {
    colors: ["#f4ecc4"],
    light: 0.9,
    unlit: 0.8,
    shines: true,
    lead: 3,
  })
  cut(
    [-37, 4, -35, -14, -21, -38, 21, -38, 35, -14, 37, 4].map(
      (value, i) => value + (i % 2 ? y : x),
    ),
    {
      colors: GREEN,
      light: 0.95,
      unlit: 0.85,
      shines: true,
      cut: fan(x, y - 90, 26),
      lead: 5,
    },
  )
}

/** One shelf of a case: books in sets, and some of the sets have gold on their spines. */
const shelf = (
  cut: Cutter,
  left: number,
  right: number,
  foot: number,
  seed: number,
) => {
  const points: number[] = [left, foot]
  const edges: number[] = []
  const gilt: Points[] = []
  let x = left
  for (let set = 0; x < right - 1; set += 1) {
    const count = 2 + Math.floor(scatter(set, seed) * 4)
    const wide = 30 + scatter(set, seed + 1) * 20
    const top = foot - SHELF * (0.66 + scatter(set, seed + 2) * 0.2)
    const to = right - x < wide * (count + 1.5) ? right : x + wide * count
    points.push(x, top, to, top)
    for (let i = 1; i <= count; i += 1) edges.push(x + ((to - x) * i) / count)
    // On every other book of a set, or it would be one long line
    const book = (to - x) / count
    if (scatter(set, seed + 3) > 0.6)
      for (let i = 0; i < count; i += 2)
        for (const down of [34, 60])
          gilt.push(box(x + i * book + 4, top + down, book - 8, 11))
    x = to
  }
  const bookAt: Cut = (px) => {
    let i = 0
    while (i < edges.length && px > edges[i]) i += 1
    return i
  }
  cut([...points, right, foot], {
    ...DIM,
    colors: BOOKS,
    cut: bookAt,
    lead: 4,
    inner: 2.4,
  })
  for (const band of gilt)
    cut(band, { light: 0.6, unlit: 0.4, colors: GOLD, lead: 3 })
}

const bookcase = (
  { sheets, y, height, seed }: Wall,
  left: number,
  right: number,
) => {
  const { cut } = sheets.wall
  cut(box(left, y, right - left, height), { ...GAP, colors: SHADE })
  for (let foot = y + height - 80; foot > y; foot -= SHELF) {
    shelf(cut, left, right, foot, seed + Math.round(foot + left))
    cut(box(left, foot, right - left, 14), { ...DIM, colors: WOOD, lead: 3 })
  }
}

/** Between two cases one sees far: case behind case, and moonlight at the end of it. */
const aisle = ({ sheets, y, height }: Wall, left: number, right: number) => {
  const { cut } = sheets.wall
  const bottom = y + height
  const middle = (left + right) / 2
  cut(box(left, y, right - left, height), {
    ...DIM,
    colors: MIST,
    unlit: 0.3,
    // Lightest high up
    light: (_, py) => 0.34 + 0.26 * Math.min(1, (bottom - py) / 1100),
    cut: (px, py) =>
      Math.floor((px - left) / 62) * 40 + Math.floor((bottom - py) / 420),
    lead: 4,
  })
  for (const [reach, colors, row] of [
    [0.34, ["#2f4ea4", "#3454ae"], 210],
    [0.2, ["#1e3684", "#223c8e"], SHELF],
  ] as const)
    for (const way of [-1, 1]) {
      const edge = way < 0 ? left : right
      const inner = edge - way * (right - left) * reach
      cut([edge, y, inner, y, inner, bottom, edge, bottom], {
        ...DIM,
        colors,
        cut: (_, py) => Math.floor((bottom - 80 - py) / row),
        lead: 4,
      })
    }
  // Somebody has left the ladder there.
  const foot = bottom - 70
  const top = foot - 780
  const railAt = (side: number, part: number) =>
    middle - 46 + side * 46 + part * 60
  const wood = { ...DIM, colors: WOOD, lead: 3 }
  for (let part = 0.06; part < 1; part += 0.085) {
    const at = foot + (top - foot) * part
    cut(box(railAt(0, part), at, 46, 8), wood)
  }
  for (const side of [0, 1])
    cut(limb([railAt(side, 0), foot, railAt(side, 1), top], [6]), wood)
}

const wall = (options: Wall) => {
  const { sheets, cells, x, y, width, height, seed } = options
  const { cut } = sheets.wall
  const isOpen = (px: number, py: number) => {
    const spot = toRoom("wall", cells, px, py)
    const cell = [Math.floor(spot.x / CELL), Math.floor(spot.y / CELL)] as const
    return cells.at(...cell) === "empty"
  }
  const count = Math.max(1, Math.round(width / BAY))
  const bay = width / count
  const first = Math.floor(scatter(seed, 5) * AISLE_IN)
  for (let i = 0; i < count; i += 1) {
    const left = x + i * bay
    const open = (i + first) % AISLE_IN === 1 ? aisle : bookcase
    open(options, left, left + bay)
  }
  for (let i = 0; i <= count; i += 1) {
    const at = x + i * bay
    cut(box(at - POST / 2, y, POST, height), {
      ...DIM,
      colors: ["#2c4690", "#304c98"],
      unlit: 0.4,
      lead: 6,
    })
    // By turns higher and lower
    const from = y + height - 640 - (i % 2) * (LAMPS_APART / 2)
    for (let lampAt = from; lampAt > y + 160; lampAt -= LAMPS_APART)
      if ([-120, -60, 0, 150].every((down) => isOpen(at, lampAt + down)))
        lamp(cut, at, lampAt)
  }
}

const MOON = { x: 30, y: -640, size: 92 }
const isMoon = (x: number, y: number) => (x - MOON.x) ** 2 + (y - MOON.y) ** 2
/** Tall and narrow, with the moon high up in it. */
const window: Picture = {
  shape: "lancet",
  width: 330,
  height: 900,
  draw(cut, outline: Points) {
    cut(outline, {
      colors: ["#5c8ce8", "#6c9cf0", "#4f7cdc"],
      light: (x, y) => 0.55 + 0.5 * Math.exp(-isMoon(x, y) / 60000),
      cut: (x, y) =>
        Math.floor((x + 400) / 55) * 40 +
        Math.floor((y + 1000 + x * 0.3) / 210),
      lead: 7,
    })
    cut(ellipse(MOON.x, MOON.y, MOON.size, MOON.size, 40), {
      colors: ["#f4f4e0", "#fffbe8", "#e4ecf0"],
      light: 1.15,
      cut: fan(MOON.x - 30, MOON.y - 130, 20, [130, 190]),
    })
  },
}

const partsOf = (color: string) =>
  [1, 3, 5].map((from) => parseInt(color.slice(from, from + 2), 16))
const lightOf = ([red, green, blue]: readonly number[]) =>
  red * 0.3 + green * 0.55 + blue * 0.15
/** As light as another color, and of the kind of this one. */
const like = (kind: readonly number[], light: number) =>
  `#${kind
    .map((part) =>
      Math.min(255, Math.round((part * light) / lightOf(kind)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`

const MIDNIGHT = [48, 78, 170]
const PALE = [130, 164, 240]
const LAMPLIGHT = [60, 190, 124]
const MOONLIGHT = [240, 230, 190]
const GILT = [216, 166, 62]

/** So much of its own color each thing keeps. */
const KEEPS = 0.16
/** There are three colors here, and each thing takes the one nearest to its own. */
const kindOf = (colors: readonly string[], shines: boolean) => {
  const all = colors.map(partsOf)
  const [red, green, blue] = [0, 1, 2].map(
    (part) => all.reduce((sum, one) => sum + one[part], 0) / all.length,
  )
  const strong = Math.max(red, green, blue) - Math.min(red, green, blue)
  if (red > blue && red >= green * 0.95)
    return strong > 90 ? (shines ? MOONLIGHT : GILT) : null
  const isGreen = green > blue * 1.02 && green > red * 1.15
  return isGreen && strong > (shines ? 70 : 20) ? LAMPLIGHT : null
}
const tinted = (glass: Glass): Glass => {
  const { colors, shines = false } = glass
  const kind = kindOf(colors, shines)
  return {
    ...glass,
    colors: colors.map((color) => {
      const light = lightOf(partsOf(color)) * 0.92
      if (kind) return like(kind, light)
      // What is pale is a little darker, or it is as light as the ledges before it.
      const own = light > 120 ? like(PALE, light * 0.8) : like(MIDNIGHT, light)
      return mixed(own, color, KEEPS)
    }),
  }
}

/** So many steps, each as wide as it is high, lead from a wall to its ceiling. */
const CORNICE = { steps: 3, size: 26 }

const cutCornice = (cut: Cutter, { x, y, way, mood }: Corner) => {
  const { steps, size } = CORNICE
  for (let step = 1; step <= steps; step += 1) {
    const wide = size * step
    const high = size * (steps + 1 - step) * 1.5
    cut(box(way > 0 ? x : x - wide, y, wide, high), {
      colors: mood.prop,
      light: 0.34 + step * 0.04,
      unlit: 0.7,
      lead: 5,
    })
  }
}

export const quietFloor: Place = {
  halls: ["organLoft", "wakingRoom"],
  colors: {
    wall: ["#14225c", "#182868"],
    column: ["#3450a8", "#3a58b0"],
    niche: BOOKS,
    deep: SHADE,
    stone: ["#111a48", "#141f52", "#0f1740"],
    rim: ["#d4def8", "#dce6fc"],
    deck: ["#2a449c", "#304aa4"],
    prop: ["#22388c", "#283f94"],
    trinket: ["#2fa870", "#c89a40", "#4a68c0"],
    edge: "eaves",
  },
  wall,
  isWall: (points, _, cells) => shareOf(points, cells) >= FAR_PART,
  // The organ is a window of its own.
  window: (usual) => (usual === windOrgan ? usual : window),
  whereNone: "window",
  tint: (cut) => (points, glass) => cut(points, tinted(glass)),
  stone: {
    // The sides of cases: long boards, and nothing across them.
    cut: (x, y) => Math.floor(x / 90) * 40 + Math.floor((y + 5000) / 720),
    corner: cutCornice,
  },
  boards: ["#4a64ac", "#546eb6"],
  hasGreenLamps: true,
}
