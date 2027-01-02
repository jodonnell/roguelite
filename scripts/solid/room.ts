import { clamp01 } from "@/src/draw/between"
import { castleSeed, planOf } from "@/src/draw/glass/castle"
import { hazeOf, HELD } from "@/src/draw/glass/haze"
import { layerArea, LAYERS, toLayer } from "@/src/draw/glass/layers"
import { FAR_SIZE, paintFar, paintFrame } from "@/src/draw/glass/paint"
import { cutRoom } from "@/src/draw/glass/room"
import { shade } from "@/src/draw/glass/shade"
import { moods } from "@/src/draw/moods"
import { FAR, type Mood } from "@/src/draw/moods/mood"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import { CELL, type Grid, isSlope, isThin, SLOPES } from "@/src/sim/grid"
import { type RoomName, rooms } from "@/src/sim/rooms"
import { runInRoom } from "../sheets/runs"

/*
 * Paints a room without a browser, as it is in a fight, and compares what is seen with
 * the grid of the rules. Furniture, foes and things aren't in it: they are drawn later.
 */

/** So many pixels of a picture go to one of the room. */
const DENSITY = 0.5
const C = CELL * DENSITY
const FINE = 2
/** How bright it is outside, for moods that don't say: as in `src/draw/room.ts`. */
const OUTSIDE = { fight: 0.33, won: 0.92 }

type Picture = Readonly<{
  width: number
  height: number
  /** Red, green and blue, from 0 to 255. */
  pixels: Uint8Array
}>

const brightOf = (pixels: Uint8Array, i: number) =>
  pixels[i] * 0.3 + pixels[i + 1] * 0.55 + pixels[i + 2] * 0.15

/** All but lips sinks into the haze in a fight, as the shader of the glass has it. */
const heldBack = (
  color: readonly number[],
  haze: readonly number[],
  solid = 0,
  lip = 0,
) => {
  const [r, g, b] = color.map((one) => one / 255)
  const gray = r * 0.3 + g * 0.55 + b * 0.15
  const light = Math.sqrt(haze[3] / Math.max(gray, 0.01))
  return [r, g, b].map((one, i) => {
    const deep = Math.max(0, gray + (one - gray) * HELD.deeper) * light
    const sunk =
      (deep + (haze[i] - deep) * HELD.sunk) * (1 - HELD.stone * solid)
    return Math.min(
      255,
      (one + (sunk - one) * (1 - lip)) * (1 + HELD.lips * lip) * 255,
    )
  })
}

/** What is seen where a room is open, with the middle of it in the middle of the screen. */
const paintOutside = (
  plan: ReturnType<typeof planOf>,
  isLit: boolean,
  haze: readonly number[],
  { width, height, pixels }: Picture,
) => {
  const name = plan.outside ?? plan.mood
  const light = (moods[name] as Mood).outsideLight ?? OUTSIDE
  const bright = isLit ? light.won : light.fight
  for (const far of ["sky", "land"] as const) {
    const map = paintFar(name, far)
    // It goes along with the camera, so each screen of a large room has it anew.
    const placeIn = (at: number, size: number, screen: number, all: number) => {
      const screens = Math.max(1, Math.round(size / DENSITY / screen))
      const own = (at / DENSITY) % (size / DENSITY / screens)
      return Math.floor(((all - screen) / 2 + own) / 2)
    }
    for (let y = 0; y < height; y += 1) {
      const row = placeIn(y, height, STAGE_HEIGHT, FAR.height)
      for (let x = 0; x < width; x += 1) {
        const column = placeIn(x, width, STAGE_WIDTH, FAR.width)
        const from = (row * FAR_SIZE.width + column) * 4
        const there = Math.min(1, (map[from + 3] / 255) * 2.02)
        const to = (y * width + x) * 3
        const own = [0, 1, 2].map((part) => map[from + part] * bright)
        const color = isLit ? own : heldBack(own, haze)
        for (let part = 0; part < 3; part += 1)
          pixels[to + part] =
            pixels[to + part] * (1 - there) + Math.min(255, color[part]) * there
      }
    }
  }
}

/** What is seen of a room, from right before each place. */
const paint = (
  plan: ReturnType<typeof planOf>,
  isLit: boolean,
  /** Told before the dark shapes of the front go over it. */
  onGround: (picture: Picture) => void,
): Picture => {
  const { sheets } = cutRoom(plan)
  const size = {
    width: plan.grid[0].length * CELL,
    height: plan.grid.length * CELL,
  }
  const width = size.width * DENSITY
  const height = size.height * DENSITY
  const pixels = new Uint8Array(width * height * 3)
  const haze = hazeOf(paintFrame(plan).haze)
  paintOutside(plan, isLit, haze, { width, height, pixels })
  for (const name of ["wall", "hall", "ground", "front"] as const) {
    if (name === "front") onGround({ width, height, pixels })
    const own = layerArea(name, size)
    // Each density makes whole pixels of this.
    const whole = (value: number) => Math.ceil(value / 20) * 20
    const area = { ...own, width: whole(own.width), height: whole(own.height) }
    const density = Math.min(DENSITY, LAYERS[name].density)
    const rough = sheets[name].cutPanes(0.5, area)
    const cut = sheets[name].cutPanes(FINE * density, area, rough)
    const { glass, detail } = shade(cut, FINE, { ...area, density }, true)
    const across = cut.width / FINE
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const at = toLayer(name, size, x / DENSITY, y / DENSITY)
        const column = Math.round((at.x - area.x) * density)
        const row = Math.round((at.y - area.y) * density)
        const from = (row * across + column) * 4
        const alpha = glass[from + 3] / 255
        const there = Math.min(1, alpha * 2.02)
        if (!(there > 0.01)) continue
        const clear = Math.max(0, alpha * 2.008 - 1.008)
        const pane = cut.list[detail[from + 2] + detail[from + 3] * 256]
        const bright = 1 + ((isLit ? 1.08 : pane.unlit) - 1) * clear
        const to = (y * width + x) * 3
        const own = [0, 1, 2].map((part) => glass[from + part] * bright)
        // What holds one says so by its unlit light: see the shader.
        const isSolid = clamp01((pane.unlit - 0.76) / 0.08)
        const isLip = clamp01((pane.unlit - 0.94) / 0.04)
        const isHeld = !isLit && name !== "front"
        const color = isHeld
          ? name === "ground"
            ? heldBack(own, haze, isSolid, isLip)
            : heldBack(own, haze)
          : own
        for (let part = 0; part < 3; part += 1)
          pixels[to + part] =
            pixels[to + part] * (1 - there) + Math.min(255, color[part]) * there
      }
    }
  }
  return { width, height, pixels }
}

/** How far down in a cell one stands at a part of it, or null if nobody does there. */
const topAt = (grid: Grid, column: number, row: number, part: number) => {
  const cell = grid[row]?.[column]
  if (!cell) return null
  if (isSlope(cell)) {
    const [left, right] = SLOPES[cell]
    return left + (right - left) * part
  }
  if (!isThin(cell) && cell !== "solid") return null
  const above = grid[row - 1]?.[column]
  return above === "empty" || (above !== undefined && isThin(above)) ? 0 : null
}

type Finding = Readonly<{
  /** "mock": it looks like a floor and isn't. "dim": a floor, and hard to see. */
  kind: "mock" | "dim" | "side" | "heavy" | "off"
  /** Where it is, in cells. */
  x: number
  y: number
  length: number
  /** How bad it is. */
  worth: number
}>

/** At least so long, in cells, is what one would try to land on. */
const LEAST_MOCK = 1.4
/** So much brighter than what is over it an edge has to be to look like a floor. */
const LEAST_STEP = 13
/** On paper, which is so much brighter, the eye sees less of the same step. */
const LEAST_STEP_ON_PAPER = 26

const compare = (
  { width, height, pixels }: Picture,
  grid: Grid,
  /** On paper what is dark stands out, and not what is bright: see `paper.ts`. */
  isPaper: boolean,
) => {
  const found: Finding[] = []
  const leastStep = isPaper ? LEAST_STEP_ON_PAPER : LEAST_STEP
  const bright = new Float32Array(width * height)
  for (let i = 0; i < bright.length; i += 1) {
    const own = brightOf(pixels, i * 3)
    bright[i] = isPaper ? 255 - own : own
  }
  /** The mean of a small field, its ends left out. */
  const mean = (left: number, right: number, top: number, bottom: number) => {
    let [sum, count] = [0, 0]
    for (let y = Math.max(0, top); y < Math.min(height, bottom); y += 1)
      for (let x = Math.max(0, left); x < Math.min(width, right); x += 1) {
        sum += bright[y * width + x]
        count += 1
      }
    return count ? sum / count : 0
  }
  const isOpen = (x: number, y: number) =>
    grid[Math.floor(y / C)]?.[Math.floor(x / C)] === "empty"
  /** Whether one does stand there, or nearly. */
  const isNearFloor = (x: number, y: number) => {
    const column = Math.floor(x / C)
    for (let row = Math.floor(y / C) - 1; row <= y / C + 1; row += 1) {
      const top = topAt(grid, column, row, x / C - column)
      if (top === null) continue
      const far = y - (row * C + top * DENSITY)
      // What is under a ledge belongs to that.
      if (far > -9 && far < 34) return true
    }
    return false
  }

  // What looks like a floor
  const step = new Float32Array(width * height)
  for (let y = 8; y < height - 8; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (!isOpen(x, y) || !isOpen(x, y - C * 0.9) || isNearFloor(x, y))
        continue
      let [over, under] = [0, 0]
      for (let d = 1; d <= 5; d += 1) {
        over += bright[(y - d - 2) * width + x]
        under += bright[(y + d) * width + x]
      }
      step[y * width + x] = (under - over) / 5
    }
  }
  const taken = new Uint8Array(width * height)
  for (let y = 8; y < height - 8; y += 1) {
    let from = -1
    let miss = 0
    let sum = 0
    for (let x = 0; x <= width; x += 1) {
      const i = y * width + x
      const isIn = x < width && step[i] >= leastStep && !taken[i]
      if (isIn) {
        if (from < 0) [from, sum] = [x, 0]
        sum += step[i]
        miss = 0
        continue
      }
      if (from < 0) continue
      miss += 1
      if (miss < 5 && x < width) continue
      const to = x - miss + 1
      const length = (to - from) / C
      if (length >= LEAST_MOCK) {
        const worth = Math.min(4, length) * (sum / (to - from))
        found.push({ kind: "mock", x: from / C, y: y / C, length, worth })
        for (let v = y; v < Math.min(height, y + 7); v += 1)
          taken.fill(1, v * width + from, v * width + to)
      }
      from = -1
      miss = 0
    }
  }

  // Floors, ledges and the sides of walls
  const rows = grid.length
  const columns = grid[0].length
  for (let row = 1; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const top = topAt(grid, column, row, 0.5)
      const left = column * C
      if (top !== null) {
        const y = row * C + top * DENSITY
        const at = (from: number, to: number) =>
          mean(left + 10, left + 20, Math.round(y + from), Math.round(y + to))
        const over = at(-12, -4)
        const isGold = !isThin(grid[row][column])
        let lip = over
        let most = 0
        let where = 0
        for (let d = -8; d < 14; d += 1) {
          const one = at(d, d + 4)
          most = Math.max(most, Math.abs(one - over))
          // Gold stands out by its light on paper too.
          if (isPaper && isGold ? one < lip : one > lip) [lip, where] = [one, d]
        }
        const place = { x: column, y: y / C, length: 1 }
        const step = isPaper ? most : lip - over
        if (step < 55) found.push({ kind: "dim", ...place, worth: 55 - step })
        else if (Math.abs(where) > 5)
          found.push({ kind: "off", ...place, worth: Math.abs(where) })
        if (isThin(grid[row][column]) && !isThin(grid[row + 1]?.[column])) {
          // Under a ledge one sees what is behind it, and not a wall of its own.
          const body = at(11, 21) - at(-12, -4)
          if (body > 22) found.push({ kind: "heavy", ...place, worth: body })
        }
      }
      if (grid[row][column] !== "solid") continue
      for (const way of [-1, 1]) {
        if (grid[row][column + way] !== "empty") continue
        const edge = way < 0 ? left : left + C
        const field = (from: number, to: number) => {
          const ends = [edge + way * from, edge + way * to]
          return mean(
            Math.min(...ends),
            Math.max(...ends),
            row * C + 12,
            row * C + 28,
          )
        }
        const apart = field(-9, 4) - field(8, 20)
        if (Math.abs(apart) < 12)
          found.push({
            kind: "side",
            x: edge / C,
            y: row,
            length: 1,
            worth: 12 - Math.abs(apart),
          })
      }
    }
  }
  return found
}

const MARKS: Record<Finding["kind"], readonly [number, number, number]> = {
  mock: [255, 0, 255],
  dim: [255, 60, 60],
  side: [255, 160, 0],
  heavy: [60, 255, 60],
  off: [60, 255, 255],
}
const mark = ({ width, height, pixels }: Picture, all: readonly Finding[]) => {
  for (const { kind, x, y, length } of all) {
    const top = Math.round(y * C)
    for (let v = top - 1; v < top + 2; v += 1)
      for (let u = Math.round(x * C); u < (x + length) * C; u += 1)
        if (v >= 0 && v < height && u >= 0 && u < width)
          pixels.set(MARKS[kind], (v * width + u) * 3)
  }
}

export const names = Object.keys(rooms) as RoomName[]

export const look = (
  name: RoomName,
  {
    isLit = false,
    isMarked = false,
    isMeasured = true,
    part = undefined as number | undefined,
  } = {},
) => {
  const run = runInRoom(name, "bellguard", names.indexOf(name), part)
  const plan = planOf(run, castleSeed(run), 0)
  let findings: Finding[] = []
  const picture = paint(plan, isLit, (ground) => {
    if (isMeasured) findings = compare(ground, plan.grid, !!plan.isPaper)
  })
  if (isMarked) mark(picture, findings)
  return { part: run.part, findings, ...picture }
}
