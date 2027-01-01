import { bricks } from "../cuts"
import { box } from "../shapes"
import type { Cutter } from "../sheet"
import { at, beam, cells } from "./tools"

/*
 * What the halls over the roofs share. They have no far wall: behind them is the sky.
 */

const COPPER = ["#3f7f7c", "#4a8c86", "#367270"]
const SLATE = ["#33586a", "#3c6476", "#2b4d5e"]

/** Takes away the wall, as far as the room is wide. */
export const cutSky = (cut: Cutter, wide: number, high: number) =>
  cut(box(at(1), at(1), at(wide - 2), at(high - 2)), {
    colors: ["#000000"],
    isHole: true,
    lead: 0,
  })

/** So wide a gable is, more or less. */
const GABLE = 8

/** The next roofs, behind this one: all gables, as on a level ridge one would try to land. */
export const roof = (
  cut: Cutter,
  [from, to, ridge, foot]: readonly [number, number, number, number],
  light = 0.34,
) => {
  const count = Math.max(1, Math.round((to - from) / GABLE))
  const wide = (to - from) / count
  const valley = ridge + (foot - ridge) * 0.62
  const line = Array.from({ length: count }, (_, i) => {
    const left = from + i * wide
    return [left, i ? valley : foot, left + wide / 2, ridge]
  }).flat()
  cut(cells(...line, to, foot), {
    colors: SLATE,
    light,
    unlit: 0.7,
    cut: bricks(66, 36, 3),
    inner: 2.2,
  })
  const edge = [...line, to, foot]
  for (let i = 0; i + 3 < edge.length; i += 2) {
    beam(cut, edge.slice(i, i + 4), 6, { colors: COPPER, light: 0.34 })
  }
}

export const chimney = (cut: Cutter, x: number, top: number, foot: number) => {
  cut(box(at(x - 0.7), at(top), at(1.4), at(foot - top)), {
    colors: SLATE,
    light: 0.42,
    cut: bricks(40, 24, 2),
  })
  // A hat like a tent, so that it is no step
  cut(cells(x - 1, top + 0.2, x, top - 0.9, x + 1, top + 0.2), {
    colors: COPPER,
    light: 0.42,
  })
}
