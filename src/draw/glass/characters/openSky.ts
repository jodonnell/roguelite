import { bricks, fan, strips } from "../cuts"
import { arch, box } from "../shapes"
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

const FRAME = ["#7c6a5a", "#887464", "#6e5e50"]
const HEARTH = ["#ffc86a", "#ffb457", "#ffdb92", "#f79a4e"]

/** A window under a round top, with a light on. It is what wakes when the room is won. */
export const litWindow = (
  cut: Cutter,
  [x, foot, wide, high]: readonly [number, number, number, number],
  colors: readonly string[] = HEARTH,
) => {
  const spring = foot - high + wide / 2
  cut(arch(at(x), at(foot + 0.18), at(wide + 0.5), at(high + 0.44)), {
    colors: FRAME,
    light: 0.5,
    cut: fan(at(x), at(spring), 18),
    lead: 5,
  })
  cut(arch(at(x), at(foot), at(wide), at(high)), {
    colors,
    light: 0.86,
    unlit: 0.42,
    shines: true,
    cut: fan(at(x), at(spring), 10, [at(wide * 0.26)]),
    lead: 5,
  })
}

/** The gable of somebody's house, with its own windows still to come. */
export const gable = (
  cut: Cutter,
  [x, half, ridge, foot]: readonly [number, number, number, number],
) => {
  const eaves = ridge + half * 1.05
  cut(
    cells(
      x - half,
      foot,
      x - half,
      eaves,
      x,
      ridge,
      x + half,
      eaves,
      x + half,
      foot,
    ),
    {
      colors: ["#3c5a78", "#456484", "#34506c"],
      light: 0.46,
      unlit: 0.66,
      cut: strips(0, at(half / 3)),
      inner: 2.4,
      lead: 6,
    },
  )
  for (const way of [-1, 1]) {
    beam(
      cut,
      [x, ridge - 0.3, x + way * (half + 0.9), eaves + 0.65],
      [15, 11],
      {
        colors: COPPER,
        light: 0.5,
        cut: bricks(46, 46, 5),
        inner: 2.4,
      },
    )
  }
}

const DEPTHS = ["#1d2a5c", "#223368", "#182450"]
const TOWN = ["#2c3f78", "#34498a", "#273868"]
const LAMPS = ["#ffd98a", "#ffc766"]
const MIST = ["#5f7fb4", "#6e8cc0"]

/**
 * What is seen between two roofs: air, and a town so small that nobody asks how deep it
 * is. Its windows are lit. There is no gold at its foot, as nothing holds one there.
 */
export const abyss = (
  cut: Cutter,
  [from, to, top, foot]: readonly [number, number, number, number],
) => {
  cut(box(at(from), at(top), at(to - from), at(foot - top)), {
    colors: DEPTHS,
    light: 0.62,
    unlit: 0.9,
    cut: bricks(170, 90, 0),
    inner: 1.6,
    lead: 0,
  })
  const count = Math.round((to - from) * 1.6)
  const wide = (to - from) / count
  for (let i = 0; i < count; i += 1) {
    const left = from + i * wide
    const high = 0.55 + ((i * 7) % 5) * 0.13
    const eaves = foot - high
    const ridge = eaves - 0.34
    cut(
      cells(
        left,
        foot,
        left,
        eaves,
        left + wide / 2,
        ridge,
        left + wide,
        eaves,
        left + wide,
        foot,
      ),
      { colors: [TOWN[i % 3]], light: 0.66, unlit: 0.9, lead: 2 },
    )
    if (i % 3 === 1) continue
    cut(box(at(left + wide * 0.36), at(eaves + 0.14), at(0.14), at(0.17)), {
      colors: LAMPS,
      light: 1,
      unlit: 1,
      lead: 1.2,
    })
  }
  for (const [x, y, half] of [
    [from + (to - from) * 0.3, foot - 1.5, 0.9],
    [from + (to - from) * 0.72, foot - 2.1, 0.7],
  ]) {
    cut(
      cells(
        x - half,
        y,
        x - half * 0.2,
        y - 0.13,
        x + half,
        y + 0.03,
        x,
        y + 0.1,
      ),
      {
        colors: MIST,
        light: 0.6,
        unlit: 0.9,
        lead: 1.6,
      },
    )
  }
}
