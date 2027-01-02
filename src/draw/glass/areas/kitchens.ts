import type { Mood } from "@/src/draw/moods/mood"
import { CELL } from "@/src/sim/grid"
import { type Cells, lineIn } from "../cells"
import { bricks, fan, strips } from "../cuts"
import { findNiches } from "../stone"
import { type LayerName, toLayer, toRoom } from "../layers"
import { scatter } from "../noise"
import { arch, box, ellipse, limb, type Points } from "../shapes"
import type { Cutter, Glass, Sheet } from "../sheet"
import { warmed } from "./copper"

/*
 * Below Stairs: kitchens and cellars. Round vaults of brick, black with soot above and
 * hot below, as all of their light comes from ovens and embers at the floor. Pipes of
 * copper, as thick as a hero, run along under each ceiling. Copper leads, soot is against
 * it, and a little verdigris.
 */

const BRICK = ["#b4602c", "#a25428", "#c46c34", "#924a26"]
const INNER = ["#8a4424", "#7a3a20", "#984e28"]
const SOOT = ["#4a281c", "#542e1e", "#40221a"]
const COPPER = ["#dc7c3a", "#cc6c30", "#e88e48"]
const VERDIGRIS = ["#5aa08c", "#4c9080", "#6aac94"]
const EMBER = ["#ff8428", "#ff9638", "#ff7620", "#ffa648"]
const IRON = ["#3a2420", "#442a24"]

export type Kitchen = Readonly<{
  cells: Cells
  seed: number
  sheets: Readonly<Record<LayerName, Sheet>>
  isTaken: (x: number, y: number) => boolean
}>

/** Its walls and its stone: whatever a room was, it is of soot and brick here. */
export const kitchenMood = (mood: Mood): Mood => ({
  ...mood,
  wall: BRICK,
  column: ["#b06236", "#a45a30", "#bc6c3c"],
  niche: ["#8a4826", "#985230", "#7c4022"],
  deep: SOOT,
  stone: ["#3c241c", "#472a20", "#341e18", "#50301f"],
  rim: ["#b8846a", "#ac785e", "#c49076"],
  deck: ["#9a5a30", "#a86438"],
  prop: ["#70422a", "#7c4a2e", "#643a26"],
  trinket: ["#c87a40", "#6a9c88", "#d09450", "#a8603a"],
  outline: "arch",
  nave: "roundels",
  edge: "bricks",
  furniture: ["barrels", "table", "barrels", "urn"],
})

/** So many cells farther from the heat it seems to be over a ramp. */
const ON_RAMP = 3

/** How far up it is from the next floor below each cell, in cells. */
const highOver = ({ at, isSolid, rows, columns }: Cells) => {
  const high = new Float32Array(rows * columns)
  for (let column = 0; column < columns; column += 1) {
    let floor = rows
    /** A ramp has a thin lip, which is only seen where it is darker over it. */
    let aside = 0
    for (let row = rows - 1; row >= 0; row -= 1) {
      if (isSolid(column, row)) [floor, aside] = [row, 0]
      else if (lineIn(at(column, row))?.isRoof === false) aside = ON_RAMP
      high[row * columns + column] = floor - row + aside
    }
  }
  return (x: number, y: number) => {
    const column = Math.max(0, Math.min(columns - 1, Math.floor(x / CELL)))
    const row = Math.max(0, Math.min(rows - 1, Math.floor(y / CELL)))
    return high[row * columns + column] - (y / CELL - row)
  }
}

type Vault = Readonly<{
  from: number
  to: number
  ceiling: number
  floor: number
}>

/** One round arch beside the other, each about as wide as it is high. */
const vaultsIn = (cells: Cells): Vault[] => {
  const { rows, columns, isSolid } = cells
  const openings = Array.from({ length: columns }, (_, column) => {
    const found: { ceiling: number; floor: number; isDone: boolean }[] = []
    let ceiling = 0
    for (let row = 0; row <= rows; row += 1) {
      if (row < rows && !isSolid(column, row)) continue
      if (row - ceiling >= 3) found.push({ ceiling, floor: row, isDone: false })
      ceiling = row + 1
    }
    return found
  })
  const vaults: Vault[] = []
  for (let column = 0; column < columns; column += 1) {
    for (const own of openings[column]) {
      if (own.isDone) continue
      let { ceiling, floor } = own
      const long = Math.max(7, Math.min(14, Math.round(floor - ceiling)))
      let to = column
      for (; to < Math.min(columns, column + long); to += 1) {
        const next = openings[to].find(
          (one) =>
            !one.isDone && one.ceiling < floor - 2 && one.floor > ceiling + 2,
        )
        if (!next) break
        ceiling = Math.min(ceiling, next.ceiling)
        floor = Math.max(floor, next.floor)
        next.isDone = true
      }
      if (to - column >= 4) vaults.push({ from: column, to, ceiling, floor })
    }
  }
  return vaults
}

/** Embers behind a round mouth of iron, in a ring of brick. */
const oven = (cut: Cutter, x: number, foot: number, wide: number) => {
  const high = wide * 0.62
  cut(arch(x, foot + 60, wide + 84, high + 102), {
    colors: BRICK,
    light: 0.66,
    unlit: 0.36,
    cut: fan(x, foot - high * 0.2, 18),
    lead: 6,
  })
  cut(arch(x, foot + 60, wide + 14, high + 67), {
    colors: IRON,
    light: 0.4,
    unlit: 0.6,
    lead: 5,
  })
  cut(arch(x, foot, wide - 10, high), {
    colors: ["#f86e1c", "#ec6218", "#ff7c28"],
    light: (_, y) => 0.34 + 0.6 * Math.max(0, 1 - (foot - y) / high),
    unlit: 0.36,
    cut: fan(x, foot + 20, 7, [high * 0.5, high * 0.8]),
    lead: 4,
  })
  for (let i = 0; i < 5; i += 1) {
    const at = x + ((i - 2) * wide) / 5.6
    cut(ellipse(at, foot - 8, wide / 9, 20 + 12 * scatter(i, x), 12), {
      // What it throws on the stone is to be amber: red is danger.
      colors: ["#ffb050", "#ffbe64", "#ffa444"],
      light: 1,
      unlit: 0.3,
      shines: true,
      lead: 4,
    })
  }
}

/** A kettle as large as a cart, on a chain, with the glow of a fire on its belly. */
const kettle = (
  cut: Cutter,
  x: number,
  y: number,
  size: number,
  top: number,
  way: 1 | -1,
) => {
  const glass = { colors: COPPER, unlit: 0.46, lead: 6 }
  const light = (_: number, py: number) =>
    0.2 + 0.5 * Math.max(0, Math.min(1, (py - y + size) / (size * 1.8)))
  cut(limb([x, top, x, y - size * 1.5], [7]), {
    colors: IRON,
    light: 0.5,
    unlit: 0.6,
    cut: strips(Math.PI / 2, 34),
    lead: 4,
  })
  const spout = [
    [0.6, 0.3],
    [1.15, 0.05],
    [1.35, -0.45],
    [1.7, -0.62],
  ].flatMap(([right, down]) => [x + way * right * size, y + down * size])
  cut(limb(spout, [size * 0.24, size * 0.17, size * 0.11, size * 0.1]), {
    ...glass,
    light,
    cut: strips(0.9 * way, 70),
  })
  // It is nearly on the boil.
  for (const [right, up, wide] of [
    [1.84, 0.84, 0.1],
    [1.66, 1.12, 0.15],
    [1.86, 1.46, 0.2],
  ])
    cut(
      ellipse(
        x + way * right * size,
        y - up * size,
        wide * size * 1.3,
        wide * size,
      ),
      { colors: ["#c8a890", "#bc9c86"], light: 0.34, unlit: 0.4, lead: 3 },
    )
  const handle = Array.from({ length: 9 }, (_, i) => {
    const turn = Math.PI + (i / 8) * Math.PI
    return [
      x + Math.cos(turn) * size * 0.72,
      y - size * 0.5 + Math.sin(turn) * size * 0.98,
    ]
  }).flat()
  cut(limb(handle, [size * 0.07]), { colors: IRON, light: 0.6, unlit: 0.6 })
  cut(ellipse(x, y - size * 0.86, size * 0.12, size * 0.12, 14), {
    colors: VERDIGRIS,
    light: 0.5,
    unlit: 0.5,
  })
  cut(ellipse(x, y - size * 0.62, size * 0.55, size * 0.24, 24), {
    ...glass,
    light: 0.34,
  })
  cut(ellipse(x, y, size, size * 0.76, 40), {
    ...glass,
    light,
    cut: (px, py) =>
      Math.floor((px - x) / (size * 0.5) + 10) * 3 +
      (py > y + size * 0.3 ? 1 : py > y - size * 0.3 ? 0 : 2),
    lead: 7,
  })
}

/** An oven in every other vault, and a kettle in the next. */
export const cutKitchen = ({ cells, seed, sheets, isTaken }: Kitchen) => {
  const over = highOver(cells)
  const { cut } = sheets.wall
  const at = (x: number, y: number) => toLayer("wall", cells, x, y)
  /** It is hot at the floor, and the soot takes the light farther up. */
  const heat = (px: number, py: number) => {
    const { x, y } = toRoom("wall", cells, px, py)
    return 0.16 + 0.62 * Math.exp(-Math.max(0, over(x, y)) / 3.8)
  }
  const end = at(cells.width, cells.height)
  cut(box(-64, -64, end.x + 128, end.y + 128), {
    colors: SOOT,
    light: heat,
    unlit: 0.48,
    cut: bricks(150, 74, seed),
    inner: 2.2,
  })
  vaultsIn(cells).forEach(({ from, to, ceiling, floor }, i) => {
    const a = at(from * CELL, ceiling * CELL)
    const b = at(to * CELL, floor * CELL)
    const x = (a.x + b.x) / 2
    const wide = b.x - a.x
    const high = Math.max(b.y - a.y, wide / 2)
    const inner = wide - 130
    const spring = b.y - high + wide / 2
    cut(arch(x, b.y + 90, wide + 6, high + 84), {
      colors: BRICK,
      light: (px, py) => heat(px, py) * 1.3 + 0.08,
      unlit: 0.42,
      cut: fan(x, spring, 24),
      inner: 2.6,
      lead: 7,
    })
    cut(arch(x, b.y + 90, inner, high + 20), {
      colors: INNER,
      light: heat,
      unlit: 0.42,
      // No course of it is level, or one would try to stand on that.
      cut: fan(x, spring, 15, [64, 200, 350, 500, 650]),
      inner: 2.2,
      lead: 7,
    })
    const middle = ((from + to) / 2) * CELL
    const isHidden = [1, 4].some((up) => isTaken(middle, (floor - up) * CELL))
    if (isHidden || inner < 240) return
    if ((i + seed) % 2 === 0 || high < 480)
      oven(cut, x, b.y, Math.min(300, inner * 0.6))
    else {
      const size = Math.min(150, inner * 0.24)
      const way = scatter(i, seed) < 0.5 ? 1 : -1
      kettle(cut, x, b.y - high * 0.45, size, b.y - high, way)
    }
  })
  cutPipes(cells, sheets.hall.cut)
}

/** As thick as a hero, to each side of its middle. */
const PIPE = 31

/** Where a ceiling goes up or down by more cells than this, a pipe ends. */
const MOST_STEP = 4

/** A pipe follows each ceiling, with a collar here and there. */
const cutPipes = (cells: Cells, cut: Cutter) => {
  const { columns, rows, isStone } = cells
  const runs: number[][] = []
  let last = -Infinity
  for (let column = 1; column < columns; column += 3) {
    let row = 0
    while (row < rows && isStone(column, row)) row += 1
    if (Math.abs(row - last) > MOST_STEP) runs.push([])
    last = row
    const under = row * CELL + PIPE + 16
    const { x, y } = toLayer("hall", cells, (column + 0.5) * CELL, under)
    runs.at(-1)?.push(x, y)
  }
  for (const points of runs.filter(({ length }) => length >= 4))
    cutPipe(cut, points)
}

const cutPipe = (cut: Cutter, points: readonly number[]) => {
  const pipe = { colors: COPPER, unlit: 0.46 }
  cut(limb(points, [PIPE]), {
    ...pipe,
    light: 0.3,
    cut: strips(0, 260),
    lead: 7,
  })
  // The fires below shine on its belly.
  const belly = points.map((value, i) => (i % 2 ? value + PIPE * 0.5 : value))
  cut(limb(belly, [PIPE * 0.34]), {
    ...pipe,
    light: 0.6,
    unlit: 0.27,
    cut: strips(0, 260),
    lead: 2.4,
  })
  for (let i = 0; i < points.length; i += 4) {
    const [x, y] = [points[i], points[i + 1]]
    cut(box(x - 15, y - PIPE - 8, 30, PIPE * 2 + 16), {
      ...pipe,
      colors: i % 16 === 4 ? VERDIGRIS : COPPER,
      light: 0.44,
      lead: 5,
    })
  }
}

/** The largest places in thick stone, a few and far apart, as a wall is to be calm. */
const placesIn = (cells: Cells) => {
  const chosen: ReturnType<typeof findNiches> = []
  for (const place of findNiches(cells)) {
    const { x, y, reach } = place
    // There are fires right under a floor already.
    const isDeep = cells.isSolid(Math.floor(x), Math.floor(y - reach - 1.9))
    const isFree = chosen.every(
      (one) => Math.hypot(one.x - x, one.y - y) > DOORS_APART,
    )
    if (isDeep && isFree && reach >= LEAST_DOOR) chosen.push(place)
  }
  return chosen
}
const DOORS_APART = 10
const LEAST_DOOR = 1.7

/** In thick stone there are the doors of more fires, and pipes that go round. */
export const cutDoors = (cut: Cutter, cells: Cells, seed: number) => {
  for (const [i, place] of placesIn(cells).entries()) {
    const [x, y, size] = [place.x, place.y, place.reach * 0.86].map(
      (value) => value * CELL,
    )
    const ring = (part: number) => ellipse(x, y, size * part, size * part, 32)
    const dim = { unlit: 0.6, lead: 6 }
    if ((i + seed) % 2) {
      for (const part of [1, 0.52]) {
        cut(ring(part), {
          ...dim,
          colors: COPPER,
          light: 0.24,
          cut: fan(x, y, part === 1 ? 8 : 5),
        })
        cut(ring(part - 0.24), { ...dim, colors: SOOT, light: 0.2 })
      }
      continue
    }
    cut(ring(1), {
      ...dim,
      colors: BRICK,
      light: 0.26,
      cut: fan(x, y, 14),
    })
    cut(ring(0.76), { ...dim, colors: IRON, light: 0.4 })
    for (const down of [-0.3, 0, 0.3]) {
      const half = size * (0.56 - Math.abs(down) * 0.6)
      cut(box(x - half, y + down * size - 5, half * 2, 10), {
        ...dim,
        colors: EMBER,
        light: 0.6,
        unlit: 0.5,
        lead: 4,
      })
    }
  }
}

const reachOf = (points: Points, at: 0 | 1) => {
  const along = points.filter((_, i) => i % 2 === at)
  return (Math.max(...along) - Math.min(...along)) / CELL
}

/** Wider and higher than this, in cells, it is a wall: and the walls are of the kitchen. */
const WALL = { wide: 9, high: 5 }
const isWall = (points: Points, { shines, isHole }: Glass) =>
  !shines &&
  !isHole &&
  reachOf(points, 0) >= WALL.wide &&
  reachOf(points, 1) >= WALL.high

/** Only what is smaller than this, in cells each way, may be of verdigris. */
const MOST_COLD = 4

/** Cuts all but the walls that a room has of its own. */
export const withoutWalls =
  (cut: Cutter): Cutter =>
  (points, glass) => {
    if (!isWall(points, glass)) cut(points, glass)
  }

/** Cuts the same in the colors of a kitchen. Windows may be cold, as it is night outside. */
export const inKitchen =
  (cut: Cutter): Cutter =>
  (points, glass) => {
    const size = reachOf(points, 0) * reachOf(points, 1)
    const colors = glass.colors.map((color) =>
      warmed(color, glass.shines === true || size < MOST_COLD),
    )
    cut(points, { ...glass, colors })
  }

/** Fires under the floor, behind a row of round mouths in the stone. */
export const cutFires = (cut: Cutter, cells: Cells, seed: number) => {
  const { isSolid, isStone } = cells
  const tops = cells.stretches(
    (column, row) =>
      row > 0 &&
      isSolid(column, row) &&
      isSolid(column, row + 1) &&
      !isStone(column, row - 1),
  )
  for (const { from, to, row } of tops) {
    const count = Math.floor((to - from) / 5)
    for (let i = 0; i < count; i += 1) {
      const x = (from + ((i + 0.5) * (to - from)) / count) * CELL
      const foot = row * CELL + 104
      cut(arch(x, foot + 8, 116, 72), {
        colors: IRON,
        light: 0.4,
        unlit: 0.8,
        cut: fan(x, foot, 11),
        lead: 5,
      })
      cut(arch(x, foot, 88, 52), {
        colors: EMBER,
        light: (_, y) => 0.5 + (0.4 * (y - foot + 52)) / 52,
        unlit: 0.5,
        cut: (px) => Math.floor((px - x + 200) / (22 + 4 * scatter(i, seed))),
        lead: 4,
      })
    }
  }
}
