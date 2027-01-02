import { bricks } from "@/src/draw/glass/cuts"
import { box, type Points, spansOf } from "@/src/draw/glass/shapes"
import type { Glass } from "@/src/draw/glass/sheet"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import type { On } from "./plate"

/** The wall around the windows, as dark as that of the castle. */
export const cutWall = (
  on: On,
  colors: readonly string[] = ["#232a6a", "#2c2f78", "#34307a", "#1f3a72"],
) =>
  on("wall")(box(0, 0, STAGE_WIDTH, STAGE_HEIGHT), {
    colors,
    light: 0.3,
    unlit: 0.7,
    cut: bricks(168, 72, 3),
    inner: 2.4,
  })

const GOLD = ["#b8863a", "#c4923e", "#a87a38"]
/** It turns a corner where it changes its way by more than this. */
const CORNER = 0.5
/** So far to each side of a corner lies a stone of its own, and it is brighter. */
const CORNER_STONE = 26

/**
 * Pieces that follow an outline, each cut straight across it, with a stone at each corner.
 * Tells which one a point is in, and whether that is such a stone.
 */
const around = (points: Points, piece: number) => {
  const count = points.length / 2
  const at = (i: number) => {
    const from = ((i + count) % count) * 2
    return { x: points[from], y: points[from + 1] }
  }
  const wayAt = (i: number) =>
    Math.atan2(at(i + 1).y - at(i).y, at(i + 1).x - at(i).x)
  const isCorner = (i: number) => {
    const turn = wayAt(i) - wayAt(i - 1)
    return Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) > CORNER
  }
  // From corner to corner, or all around where there is none
  const corners = Array.from({ length: count }, (_, i) => i).filter(isCorner)
  const starts = corners.length > 0 ? corners : [0]
  const sides = starts.map((start, n) => {
    const next = starts[n + 1] ?? starts[0] + count
    const edges: {
      x: number
      y: number
      dx: number
      dy: number
      far: number
    }[] = []
    let long = 0
    for (let i = start; i < next; i += 1) {
      const { x, y } = at(i)
      const [dx, dy] = [at(i + 1).x - x, at(i + 1).y - y]
      edges.push({ x, y, dx, dy, far: long })
      long += Math.hypot(dx, dy)
    }
    const stone = corners.length > 0 ? CORNER_STONE : 0
    const pieces = Math.max(1, Math.round((long - 2 * stone) / piece))
    return { edges, long, stone, pieces }
  })
  return (px: number, py: number) => {
    let best = Infinity
    let found = { side: 0, far: 0 }
    sides.forEach(({ edges }, side) => {
      for (const { x, y, dx, dy, far } of edges) {
        const long = dx * dx + dy * dy
        if (long === 0) continue
        const part = Math.max(
          0,
          Math.min(1, ((px - x) * dx + (py - y) * dy) / long),
        )
        const off = (px - x - dx * part) ** 2 + (py - y - dy * part) ** 2
        if (off >= best) continue
        best = off
        found = { side, far: far + part * Math.sqrt(long) }
      }
    })
    const { long, stone, pieces } = sides[found.side]
    // The stone at a corner belongs to both of its sides.
    if (found.far < stone) return { piece: found.side, isStone: true }
    if (found.far > long - stone) {
      return { piece: (found.side + 1) % sides.length, isStone: true }
    }
    const part = (found.far - stone) / (long - 2 * stone)
    const piece = Math.min(pieces - 1, Math.floor(part * pieces))
    return { piece: 1000 + found.side * 200 + piece, isStone: false }
  }
}

/** Around a window. It is lit with it. */
export const cutFrame = (on: On, group: string, points: Points, piece = 90) => {
  const find = around(points, piece)
  on(group)(points, {
    colors: GOLD,
    light: (x, y) => (find(x, y).isStone ? 1 : 0.76),
    unlit: 0.5,
    cut: (x, y) => find(x, y).piece,
    inner: 3,
    lead: 7,
  })
}

/** What is cut on it is seen only within this window. */
export const within = (on: On, points: Points): On => {
  const clip = spansOf(points)
  return (group, place = { x: 0, y: 0, scale: 1 }) =>
    on(group, { ...place, clip })
}

/** Dark, even glass that words can be read on: few panes, and hardly a line between them. */
export const PANEL_GLASS: Glass = {
  colors: ["#1e2258", "#20255c", "#232258"],
  light: 0.44,
  unlit: 0.7,
  cut: bricks(760, 380, 9),
  inner: 1,
  even: 1,
}

/** The same outline, this much farther out on all sides. It runs clockwise. */
export const growBy = (points: Points, by: number): Points => {
  const count = points.length / 2
  const at = (i: number) => {
    const from = ((i + count) % count) * 2
    return { x: points[from], y: points[from + 1] }
  }
  return Array.from({ length: count }, (_, i) => {
    const [before, here, after] = [at(i - 1), at(i), at(i + 1)]
    const one = Math.atan2(here.y - before.y, here.x - before.x)
    const two = Math.atan2(after.y - here.y, after.x - here.x)
    // Half way between the two edges, and farther out where they turn sharply
    const turn = Math.atan2(Math.sin(two - one), Math.cos(two - one)) / 2
    const far = by / Math.max(0.4, Math.cos(turn))
    const way = one + turn - Math.PI / 2
    return [here.x + Math.cos(way) * far, here.y + Math.sin(way) * far]
  }).flat()
}

/** How wide the band of small panes is that runs along the frame of a panel. */
const BAND = 16

/** A panel of it, in a frame, with a band of colored glass between the two. */
export const cutPanel = (on: On, group: string, points: Points) => {
  cutFrame(on, group, growBy(points, 21), 84)
  const find = around(points, 42)
  on(group)(points, {
    colors: ["#2f6f9c", "#5a4aa4", "#2f7f8c", "#4a4c9c"],
    light: 0.5,
    unlit: 0.6,
    cut: (x, y) => find(x, y).piece,
    inner: 2.4,
  })
  on(group)(growBy(points, -BAND), PANEL_GLASS)
}

/** A star in the night behind a window: four long points, the first straight up. */
export const starAt = (x: number, y: number, size: number) =>
  Array.from({ length: 8 }, (_, i) => {
    const far = i % 2 ? size * 0.42 : size * 1.4
    const turn = (i / 8) * Math.PI * 2
    return [x + Math.sin(turn) * far, y - Math.cos(turn) * far]
  }).flat()
