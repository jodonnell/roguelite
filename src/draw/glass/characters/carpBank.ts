import { fan, shards } from "../cuts"
import { scatter } from "../noise"
import { ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, cells, glow, range, slab } from "./tools"

/** Where the water comes in, and the light with it. */
const HOLE = { x: 15.5, y: 1.2 }
const WEED = [
  ["#3f7c74", "#4a8a80", "#376e68"],
  ["#4c6e9a", "#587aa6", "#42628c"],
]
const SAFE = ["#6a6894", "#7674a2", "#5e5c86"]

/** The light goes on and on sideways, as it does in deep water. */
const waves = (x: number, y: number) => {
  const by = y + Math.sin(x / 150) * 26 + Math.sin(x / 61) * 8
  const row = Math.floor(by / 58)
  return (
    row * 90 + Math.floor((x + scatter(row, 3) * 260) / (150 + (row % 3) * 46))
  )
}

const weed = (
  cut: Cutter,
  x: number,
  foot: number,
  high: number,
  i: number,
) => {
  const points = range(0, 5).flatMap((k) => [
    x + Math.sin(k * 1.5 + i) * 0.28 * (0.4 + k * 0.2),
    foot - (high * k) / 5,
  ])
  cut(limb(cells(...points), [13, 16, 14, 11, 7, 2]), {
    colors: WEED[i % 2],
    light: 0.44,
    unlit: 0.75,
    cut: (_, y) => Math.floor(y / 40),
    lead: 4.6,
    inner: 2,
  })
}

/** Little doors in the wall, each with somebody's number on it. Some are ajar. */
const safes = (cut: Cutter, left: number, top: number) => {
  for (const [i, u] of [0, 1, 2, 3].entries()) {
    for (const v of [0, 1, 2]) {
      const [x, y] = [left + u * 1.5, top + v * 1.35]
      const isOpen = (i * 5 + v * 3) % 7 === 2
      slab(cut, [x, y, x + 1.36, y + 1.2], {
        colors: isOpen ? ["#1c2450"] : SAFE,
        light: isOpen ? 0.3 : 0.4 + scatter(i, v) * 0.06,
        unlit: 0.75,
        lead: 5,
      })
      if (isOpen) {
        cut(cells(x, y, x - 0.5, y - 0.12, x - 0.5, y + 1.32, x, y + 1.2), {
          colors: SAFE,
          light: 0.5,
          lead: 4.4,
        })
        continue
      }
      cut(ellipse(at(x + 0.68), at(y + 0.6), 15), {
        colors: ["#b09a5c", "#bca668"],
        light: 0.54,
        cut: fan(at(x + 0.68), at(y + 0.6), 4),
        lead: 3.6,
        inner: 1.6,
      })
    }
  }
}

/** The Deposit: a vault under water, lit from where one fell in. */
export const carpBank: Character = {
  hues: {
    wall: ["#234c70", "#2a5578", "#1f4466", "#305e80"],
    column: ["#3c6484"],
    niche: ["#2b5070"],
    deep: ["#142c48"],
  },
  stone: ["#33506c", "#3b5a76", "#2c4660", "#466480"],
  stoneCut: shards(104, 12),
  window: null,
  shine: { x: at(HOLE.x), y: at(2) },
  sun: { x: at(HOLE.x), y: -380 },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  hasLamps: false,
  boards: ["#c0a8d8", "#ccb6e2"],
  back(cut) {
    slab(cut, [0, 0, 32, 18], {
      colors: ["#24688a", "#2c7698", "#205c80", "#348498", "#2a6090"],
      light: glow(HOLE.x, HOLE.y, 9, 0.24, 0.6),
      unlit: 0.8,
      cut: waves,
      lead: 4.6,
      inner: 2.6,
    })
    // The basin from below, with somebody's ceiling in it
    cut(ellipse(at(HOLE.x), at(HOLE.y + 0.7), at(5.4), at(0.95), 40), {
      colors: ["#a8ecf0", "#c4f4ec", "#8cd8ec", "#e0fbf0"],
      light: 0.88,
      unlit: 0.85,
      shines: true,
      cut: fan(at(HOLE.x), at(HOLE.y + 0.7), 16, [at(1.1), at(2.8)]),
      lead: 5,
      inner: 2.4,
    })
    safes(cut, 5.3, 4.2)
    safes(cut, 21, 4.2)
    // What the shells grow on
    for (const [x, way] of [
      [10, 1],
      [22, -1],
    ]) {
      beam(cut, [x, 10.3, x - way * 0.5, 12, x + way * 0.1, 14], [26, 18, 30], {
        colors: ["#7a5c94", "#8668a0"],
        light: 0.44,
        cut: (_, y) => Math.floor(y / 44),
        inner: 2,
      })
      cut(
        cells(
          x - 1.15,
          10.28,
          x + 1.15,
          10.28,
          x + 0.75,
          10.95,
          x,
          11.2,
          x - 0.75,
          10.95,
        ),
        {
          colors: ["#a07cc0", "#b08cce"],
          light: 0.54,
          cut: fan(at(x), at(9.6), 34),
          lead: 5,
          inner: 2,
        },
      )
    }
    for (const [i, [x, foot, high]] of [
      [1.6, 9, 3.4],
      [2.7, 9, 2.4],
      [7.4, 12, 3],
      [12.2, 14, 2.6],
      [13, 14, 1.7],
      [19, 14, 2.9],
      [19.9, 14, 1.8],
      [24.7, 12, 3.2],
      [29.2, 9, 2.6],
      [30.3, 9, 3.6],
    ].entries()) {
      weed(cut, x, foot, high, i)
    }
  },
}
