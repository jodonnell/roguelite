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

const GOLD = ["#8a6a2e", "#a07a34", "#6f5a3a"]

/** Around a window. It is lit with it. */
export const cutFrame = (on: On, group: string, points: Points, piece = 90) => {
  const { top, bottom } = spansOf(points)
  const across = points.filter((_, i) => i % 2 === 0)
  const x = (Math.min(...across) + Math.max(...across)) / 2
  const y = (top + bottom) / 2
  const round = Math.round(((bottom - top) * 3) / piece)
  on(group)(points, {
    colors: GOLD,
    light: 0.66,
    unlit: 0.55,
    cut: (px, py) =>
      Math.floor((Math.atan2(py - y, px - x) / (Math.PI * 2) + 1) * round),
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

/** Dark, even glass that words can be read on. */
export const PANEL_GLASS: Glass = {
  colors: ["#1f2360", "#24286a", "#282460"],
  light: 0.46,
  unlit: 0.7,
  cut: bricks(148, 118, 9),
  inner: 1.8,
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

/** A panel of it, in a frame. */
export const cutPanel = (on: On, group: string, points: Points) => {
  const grown = growBy(points, 21)
  cutFrame(on, group, grown, 84)
  on(group)(points, PANEL_GLASS)
}

/** A star in the night behind a window: four long points, the first straight up. */
export const starAt = (x: number, y: number, size: number) =>
  Array.from({ length: 8 }, (_, i) => {
    const far = i % 2 ? size * 0.42 : size * 1.4
    const turn = (i / 8) * Math.PI * 2
    return [x + Math.sin(turn) * far, y - Math.cos(turn) * far]
  }).flat()
