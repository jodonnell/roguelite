import type { Mood } from "@/src/draw/moods/mood"
import { CELL } from "@/src/sim/grid"
import { bricks, fan, shards, strips } from "./cuts"
import { scatter } from "./noise"
import { rib, windowShape } from "./ribs"
import { box, ellipse, limb } from "./shapes"
import type { Cutter } from "./sheet"

/*
 * The far wall, and the windows in it that are open to the world outside. It is
 * dark and calm, also when it is lit: nothing on it may be as bright as what
 * moves in front of it.
 */

/** A part of the wall, between two columns, from its floor to its ceiling. */
export type Bay = Readonly<{
  x: number
  width: number
  floor: number
  ceiling: number
}>
type WallOptions = Readonly<{
  cut: Cutter
  mood: Mood
  seed: number
  bays: readonly Bay[]
  light: (x: number, y: number) => number
}>

/** Lower or narrower than this, a bay has no window. */
const LEAST_HIGH = 4 * CELL
const LEAST_WIDE = 150
/** The wall goes on below a floor: from farther up, more of it is seen. */
const BELOW = 110

/** What is between windows, by how the wall is built. */
const NAVES: Record<Mood["nave"], (options: WallOptions, bay: Bay) => void> = {
  arcade({ cut, mood, light }, { x, width, floor, ceiling }) {
    const high = floor - ceiling
    const wide = Math.min(190, width - 60)
    cut(windowShape(mood.outline, x, floor - 8, wide, high * 0.8), {
      colors: mood.niche,
      light: (px, py) => light(px, py) * 1.15,
      cut: bricks(64, 92, x),
      inner: 2,
    })
    cut(windowShape(mood.outline, x, floor - 8, wide * 0.5, high * 0.62), {
      colors: mood.deep,
      light,
      cut: bricks(48, 140, x + 1),
      inner: 1.8,
      lead: 4,
    })
  },
  /** Copper pans on hooks, each as round as the bottom of a bottle. */
  roundels({ cut, mood, light }, { x, width, floor, ceiling }) {
    const high = floor - ceiling
    const size = Math.min(50, (width - 50) / 4.4)
    const top = ceiling + high * 0.24
    const rows = Math.max(1, Math.floor((high * 0.55) / (size * 2.5)))
    for (let row = 0; row < rows; row += 1) {
      const y = top + row * size * 2.5
      cut(box(x - size * 2.3, y - 9, size * 4.6, 12), {
        colors: mood.column,
        light: (px, py) => light(px, py) * 1.1,
        cut: strips(0, 70),
        lead: 4,
      })
      for (const side of [-1.1, 1.1]) {
        const at = x + side * size
        const middle = y + size * 1.1
        const reach = size * (0.72 + 0.26 * scatter(row, Math.round(at)))
        const pan = { light, inner: 2, lead: 3.6 }
        cut(limb([at, y, at, middle], [5]), { ...pan, colors: mood.column })
        cut(ellipse(at, middle, reach), {
          ...pan,
          colors: mood.niche,
          light: (px, py) => light(px, py) * 1.2,
          cut: fan(at, middle, 7, [reach * 0.55]),
        })
      }
    }
  },
  /** Tall spines on boards, each as wide and as high as it likes. */
  shelves({ cut, mood, seed, light }, { x, width, floor, ceiling }) {
    const room = floor - ceiling - 48
    const shelf = room / Math.max(1, Math.round(room / 200))
    const left = x - width / 2 + 34
    const right = x + width / 2 - 34
    for (let y = floor - 8; y - shelf > ceiling + 38; y -= shelf) {
      cut(box(left - 6, y - shelf + 12, right - left + 12, shelf - 12), {
        colors: mood.deep,
        light: (px, py) => light(px, py) * 0.8,
        inner: 1.8,
        lead: 4,
      })
      let at = left
      for (let book = 0; at < right - 20; book += 1) {
        const key = Math.round(at * 7 + y)
        const wide = Math.min(right - at, 26 + scatter(key, seed) * 34)
        const high = (0.55 + scatter(seed, key) * 0.33) * shelf
        const band = y - high * 0.78
        cut(box(at, y - high, wide, high), {
          colors: book % 3 ? mood.niche : mood.column,
          light: (px, py) => light(px, py) * 0.95,
          cut: (_, py) => (py < band ? 0 : py < band + 16 ? 1 : 2),
          inner: 2,
          lead: 3.4,
        })
        at += wide
      }
      cut(box(left - 14, y - 4, right - left + 28, 12), {
        colors: mood.column,
        light: (px, py) => light(px, py) * 1.1,
        lead: 3.6,
      })
    }
  },
  /** Wax cells, some of them empty. */
  combs({ cut, mood, seed, light }, { x, width, floor, ceiling }) {
    const size = 38
    const high = floor - ceiling
    const across = Math.max(1, Math.floor((width - 60) / (size * 1.6)))
    for (let i = 0; i < across; i += 1) {
      const px = x + (i - (across - 1) / 2) * size * 1.6
      const count = Math.floor(
        (high * (0.35 + 0.35 * scatter(i, seed + Math.round(x)))) /
          (size * 1.8),
      )
      for (let row = 0; row < count; row += 1) {
        const y = ceiling + 40 + (row + (i % 2) / 2 + 0.5) * size * 1.8
        const cell = Array.from({ length: 6 }, (_, corner) => {
          const turn = (corner / 6) * Math.PI * 2
          return [px + Math.cos(turn) * size, y + Math.sin(turn) * size]
        }).flat()
        const isEmpty = scatter(i * 31 + row, seed) < 0.35
        cut(cell, {
          colors: isEmpty ? mood.deep : mood.niche,
          light: (a, b) => light(a, b) * (isEmpty ? 0.9 : 1.2),
          lead: 5,
          cut: isEmpty ? undefined : fan(px, y, 3),
          inner: 2,
        })
      }
    }
  },
  /** Boards, with the rafters of the roof before them. */
  planks({ cut, mood, seed, light }, { x, width, floor, ceiling }) {
    const left = x - width / 2 + 26
    cut(box(left, ceiling + 70, width - 52, floor - ceiling - 70), {
      colors: mood.niche,
      light: (px, py) => light(px, py) * 0.92,
      cut: (px, py) =>
        Math.floor((px - left) / 46) * 16 +
        Math.floor(
          (py + scatter(Math.floor((px - left) / 46), seed) * 200) / 230,
        ) +
        900,
      inner: 2,
    })
    const middle = (ceiling + floor) / 2
    for (const side of [-1, 1]) {
      cut(
        limb(
          [
            x - side * width * 0.46,
            ceiling + 80,
            x + side * width * 0.46,
            middle + 60,
          ],
          [15],
        ),
        {
          colors: mood.column,
          light: (px, py) => light(px, py) * 0.95,
          cut: strips(0.6, 120),
          lead: 4.6,
        },
      )
    }
  },
  /** Bent iron, and what has climbed up on it. */
  trellis({ cut, mood, seed, light }, { x, width, floor, ceiling }) {
    const high = floor - ceiling
    const wide = Math.min(210, width - 60)
    cut(windowShape("arch", x, floor - 6, wide, high * 0.8), {
      colors: mood.deep,
      light: (px, py) => light(px, py) * 1.05,
      cut: shards(70, Math.round(x)),
      inner: 1.8,
    })
    for (const part of [-0.3, 0.3]) {
      cut(
        limb(
          [x + part * wide, floor, x + part * wide, floor - high * 0.62],
          [4],
        ),
        {
          colors: mood.column,
          light,
          lead: 3.4,
        },
      )
    }
    for (const side of [-1, 1]) {
      const vine: number[] = []
      for (let i = 0; i <= 7; i += 1) {
        vine.push(
          x + side * wide * (0.42 - 0.16 * Math.sin(i * 1.3 + seed)),
          floor - (high * 0.86 * i) / 7,
        )
      }
      for (let i = 1; i < 8; i += 1) {
        const out = i % 2 ? 1 : -1
        const px = vine[i * 2] + out * 22
        const py = vine[i * 2 + 1]
        cut([px - 20, py, px - 4, py - 15, px + 22, py - 5, px + 6, py + 14], {
          colors: mood.niche,
          light: (a, b) => light(a, b) * 1.3,
          isSoft: true,
          lead: 3.6,
        })
      }
      cut(limb(vine, [8, 7, 6, 6, 5, 5, 4, 3]), {
        colors: mood.column,
        light,
        lead: 3.4,
      })
    }
  },
}

/** Lead and stone that hold the glass of an open window. */
const cutOpening = (
  { cut, mood, light }: WallOptions,
  { x, width, floor, ceiling }: Bay,
) => {
  const high = floor - ceiling
  const wide = Math.min(330, width - 76)
  const sill = floor - Math.min(86, high * 0.16)
  const tall = Math.min(high * 0.74, sill - ceiling - 74)
  const shape = (grow: number) =>
    windowShape(
      mood.outline,
      x,
      sill + grow * 0.6,
      wide + grow * 2,
      tall + grow * 1.6,
    )
  // The wall is thick: its inner side is seen around the opening.
  cut(shape(34), {
    colors: mood.column,
    light: (px, py) => light(px, py) * 1.12,
    cut: fan(x, sill - tall * 0.45, 17),
    inner: 2.4,
    lead: 5,
  })
  cut(shape(13), {
    colors: mood.deep,
    light: (px, py) => light(px, py) * 0.9,
    cut: fan(x, sill - tall * 0.45, 9),
    lead: 5,
  })
  cut(shape(0), { colors: ["#000000"], isHole: true, lead: 6 })
  const bar = { colors: mood.deep, light: 0.24, lead: 4 }
  const top = sill - tall
  if (mood.outline === "round") {
    cut(limb([x, top, x, sill], [4]), bar)
    cut(
      limb([x - wide / 2, sill - tall / 2, x + wide / 2, sill - tall / 2], [4]),
      bar,
    )
  } else {
    const cross = sill - tall * 0.56
    const posts = wide > 230 ? [-1 / 6, 1 / 6] : [0]
    for (const part of posts)
      cut(box(x + part * wide - 4, top + 12, 8, tall - 12), bar)
    cut(box(x - wide / 2, cross - 4, wide, 8), bar)
  }
  cut(box(x - wide / 2 - 44, sill + 12, wide + 88, 20), {
    colors: mood.column,
    light: (px, py) => light(px, py) * 1.3,
    cut: strips(0, 84),
    lead: 4.6,
  })
}

/** All that is built into the far wall, but its great window. */
export const cutWall = (options: WallOptions) => {
  const { cut, mood, seed, bays, light } = options
  const isOpen = (bay: Bay, i: number) =>
    bay.floor - bay.ceiling >= LEAST_HIGH &&
    bay.width >= LEAST_WIDE &&
    (i + seed) % 3 !== 0
  bays.forEach((bay, i) => {
    if (!isOpen(bay, i)) NAVES[mood.nave](options, bay)
  })
  bays.forEach((bay, i) => {
    if (isOpen(bay, i)) cutOpening(options, bay)
  })

  // Bays next to each other share a column. The vault springs from there.
  const edges = new Map(
    bays.flatMap(({ x, width, floor, ceiling }) =>
      [x - width / 2, x + width / 2].map(
        (edge) =>
          [
            `${Math.round(edge)} ${Math.round(floor)}`,
            { x: edge, floor, ceiling },
          ] as const,
      ),
    ),
  )
  for (const { x, width, floor, ceiling } of bays) {
    if (floor - ceiling < LEAST_HIGH) continue
    const isPointed = mood.outline === "lancet" || mood.outline === "flat"
    cut(rib(x - width / 2, x + width / 2, ceiling + 76, 84, 11, isPointed), {
      colors: mood.column,
      light: (px, py) => light(px, py) * 1.05,
      cut: strips(0, 60),
      inner: 2,
      lead: 4.6,
    })
  }
  for (const { x, floor, ceiling } of edges.values()) {
    const top = ceiling + 74
    cut(box(x - 20, top, 40, floor - top + BELOW), {
      colors: mood.column,
      light: (px, py) => light(px, py) * 1.1,
      cut: bricks(400, 96),
      inner: 2.2,
    })
    cut(box(x - 28, floor - 40, 56, 40 + BELOW), {
      colors: mood.column,
      light,
      lead: 4,
      cut: bricks(400, 40),
    })
    cut(
      [x - 40, top - 8, x + 40, top - 8, x + 24, top + 34, x - 24, top + 34],
      {
        // Not gold: that is for what can be stood on.
        colors: mood.column,
        light: (px, py) => light(px, py) * 1.4,
        lead: 4,
      },
    )
  }
}
