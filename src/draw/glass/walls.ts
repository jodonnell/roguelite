import type { Cut } from "./cuts"
import { bricks, fan, shards } from "./cuts"
import { scatter } from "./noise"
import { arch, box, ellipse, lancet } from "./shapes"
import type { Cutter } from "./sheet"

/*
 * The far wall. It is dark and calm, also when it is lit: nothing on it may be
 * as bright as what moves in front of it.
 */

export type Hues = Readonly<{
  wall: readonly string[]
  column: readonly string[]
  niche: readonly string[]
  deep: readonly string[]
}>

export const HUES: readonly Hues[] = [
  {
    // Ink and violet
    wall: ["#232a6a", "#2c2f78", "#34307a", "#1f3a72", "#3c2f74"],
    column: ["#4a4f9a", "#5a55a6", "#46609c", "#6a5aa8"],
    niche: ["#2f5f9a", "#3a4fa0", "#2f7a9a", "#4a4aa8"],
    deep: ["#1f2560", "#262a6c"],
  },
  {
    // Deep water
    wall: ["#17415e", "#1b4a68", "#1c3a66", "#205466", "#243668"],
    column: ["#2f7288", "#3a6c96", "#2f7f86", "#46639a"],
    niche: ["#2b5fa0", "#2a7a90", "#3a55a0", "#287f7c"],
    deep: ["#142f56", "#17395a"],
  },
  {
    // Plums
    wall: ["#43265f", "#502a66", "#382a6a", "#5a2a5c", "#3e2352"],
    column: ["#74468c", "#84487e", "#5f4a96", "#8a5488"],
    niche: ["#5a3c94", "#7a3f84", "#46479a", "#8a4672"],
    deep: ["#2f1f56", "#3a2058"],
  },
  {
    // A wood at night
    wall: ["#1c3f4a", "#1f4a4c", "#22365c", "#1a4a44", "#2a3a5e"],
    column: ["#3b6f72", "#46707f", "#3a7a66", "#4d6288"],
    niche: ["#2c6a72", "#33788a", "#2f7a62", "#3f5c92"],
    deep: ["#15303f", "#18383f"],
  },
]

/** A part of the wall, between two columns, from its floor to its ceiling. */
export type Bay = Readonly<{
  x: number
  width: number
  floor: number
  ceiling: number
}>
type NaveOptions = Readonly<{
  cut: Cutter
  hues: Hues
  seed: number
  bays: readonly Bay[]
  light: (x: number, y: number) => number
}>

/** Blind arches, one in another. */
const arcade = (outline: typeof lancet) => (options: NaveOptions) => {
  const { cut, hues, bays, light } = options
  for (const { x, width, floor, ceiling } of bays) {
    const high = floor - ceiling
    const wide = Math.min(190, width - 60)
    cut(outline(x, floor - 8, wide, high * 0.8), {
      colors: hues.niche,
      light: (px, py) => light(px, py) * 1.2,
      cut: bricks(64, 92, x),
      inner: 2,
    })
    cut(outline(x, floor - 8, wide * 0.5, high * 0.62), {
      colors: hues.deep,
      light,
      cut: bricks(48, 140, x + 1),
      inner: 1.8,
      lead: 4,
    })
  }
}

/** Rows of round panes over a dark dado, like the bottoms of bottles. */
const roundels = (options: NaveOptions) => {
  const { cut, hues, bays, light } = options
  for (const { x, width, floor, ceiling } of bays) {
    const high = floor - ceiling
    const size = Math.min(52, (width - 40) / 4)
    const top = ceiling + high * 0.2
    const rows = Math.floor((high * 0.55) / (size * 2.3))
    cut(box(x - size * 2.3, top, size * 4.6, rows * size * 2.3 + 14), {
      colors: hues.deep,
      light: (px, py) => light(px, py) * 1.1,
      cut: shards(74, x),
      inner: 1.8,
    })
    for (let i = 0; i < rows * 2; i += 1) {
      const at = x + (i % 2 ? 1 : -1) * size * 1.1
      const y = top + 8 + (Math.floor(i / 2) + 0.5) * size * 2.3
      const ring = { light, inner: 2, lead: 3.6 }
      cut(ellipse(at, y, size), { ...ring, colors: hues.niche })
      cut(ellipse(at, y, size * 0.45), { ...ring, colors: hues.column })
    }
  }
}

/** Tall spines on boards, each as wide and as high as it likes. */
const shelves = (options: NaveOptions) => {
  const { cut, hues, seed, bays, light } = options
  for (const { x, width, floor, ceiling } of bays) {
    const room = floor - ceiling - 48
    const shelf = room / Math.max(1, Math.round(room / 236))
    const left = x - width / 2 + 34
    const right = x + width / 2 - 34
    for (let y = floor - 8; y - shelf > ceiling + 38; y -= shelf) {
      cut(box(left - 6, y - shelf + 12, right - left + 12, shelf - 12), {
        colors: hues.deep,
        light: (px, py) => light(px, py) * 0.8,
        inner: 1.8,
        lead: 4,
      })
      let at = left
      for (let book = 0; at < right - 20; book += 1) {
        const key = Math.round(at * 7 + y)
        const wide = Math.min(right - at, 26 + scatter(key, seed) * 34)
        const high = (0.62 + scatter(seed, key) * 0.28) * shelf
        const band = y - high * 0.78
        cut(box(at, y - high, wide, high), {
          colors: book % 3 ? hues.niche : hues.column,
          light: (px, py) => light(px, py) * 0.95,
          cut: (_, py) => (py < band ? 0 : py < band + 16 ? 1 : 2),
          inner: 2,
          lead: 3.4,
        })
        at += wide
      }
      cut(box(left - 14, y - 4, right - left + 28, 12), {
        colors: hues.column,
        light: (px, py) => light(px, py) * 1.1,
        lead: 3.6,
      })
    }
  }
}

const NAVES = [arcade(lancet), roundels, shelves, arcade(arch)]

/** What stands along the far wall in the room with this seed. */
export const cutNave = (options: NaveOptions) => {
  const { cut, hues, seed, bays, light } = options
  NAVES[seed % NAVES.length](options)
  // Bays next to each other share a column.
  const edges = new Map(
    bays.flatMap(({ x, width, floor, ceiling }) =>
      [x - width / 2, x + width / 2].map(
        (edge) => [`${edge} ${floor}`, { x: edge, floor, ceiling }] as const,
      ),
    ),
  )
  const stones: Cut = bricks(400, 86)
  for (const { x, floor, ceiling } of edges.values()) {
    cut(box(x - 22, ceiling + 60, 44, floor - ceiling - 60), {
      colors: hues.column,
      light: (px, py) => light(px, py) * 1.25,
      cut: stones,
      inner: 2.2,
    })
    const top = ceiling + 60
    cut([x - 40, top, x + 40, top, x + 27, top + 42, x - 27, top + 42], {
      // Not gold: that is for what can be stood on.
      colors: hues.column,
      light: (px, py) => light(px, py) * 1.6,
      lead: 4,
    })
  }
}

type RoseOptions = Readonly<{
  cut: Cutter
  hues: Hues
  seed: number
  x: number
  y: number
  reach: number
}>

/** A blind window, let into thick stone. It has no light of its own. */
export const cutBlindRose = (options: RoseOptions) => {
  const { cut, hues, seed, x, y, reach } = options
  const petals = [6, 8, 10][seed % 3]
  const dim = { unlit: 0.7, inner: 2.2, lead: 4.5 }
  const ring = (part: number) => ellipse(x, y, reach * part)
  cut(ring(1), {
    ...dim,
    colors: ["#4a4290", "#54479a", "#43488c"],
    light: 0.4,
    cut: fan(x, y, petals * 2, [reach * 0.5]),
    lead: 6,
  })
  cut(ring(0.82), {
    ...dim,
    colors: hues.deep,
    light: 0.42,
    cut: fan(x, y, petals, [reach * 0.5]),
  })
  for (let i = 0; i < petals; i += 1) {
    const angle = ((i + 0.5) / petals) * Math.PI * 2
    const far = reach * 0.56
    cut(
      ellipse(
        x + Math.cos(angle) * far,
        y + Math.sin(angle) * far,
        reach * (1.45 / petals),
      ),
      { ...dim, colors: hues.niche, light: 0.36 },
    )
  }
  cut(ring(0.27), {
    ...dim,
    colors: hues.column,
    light: 0.36,
    cut: fan(x, y, petals / 2, [reach * 0.1]),
  })
}
