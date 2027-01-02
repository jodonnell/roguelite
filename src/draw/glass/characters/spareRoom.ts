import { fan, shards, strips } from "../cuts"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, cells, glow, range, slab } from "./tools"

const WALL = ["#a8622c", "#b46e34", "#9a5626", "#be7a3c"]
const BRASS = ["#c89a48", "#d4a856", "#b88a3c"]
const WOOD = ["#7a4a34", "#86543c", "#6c402e"]
const LAND = ["#f0a848", "#e8984a", "#f6b85c"]
const WORLD = { x: 15, y: 7.2, r: 4.5 }
/** Lands that nobody has ever found, by their edges around the middle of the world. */
const LANDS = [
  [
    -3.2, -1.9, -1.4, -3.1, 0.2, -2.6, 0.1, -1.3, -1.1, -0.9, -1.5, 0.3, -2.9,
    0,
  ],
  [1.1, -1.5, 2.6, -2.3, 3.7, -0.6, 2.9, 0.7, 1.6, 0.4],
  [-1.6, 1.3, 0.2, 0.9, 1.4, 1.9, 0.7, 3.4, -0.6, 3.7, -1.3, 2.6],
] as const

/** A globe of some other world, as large as the wall. */
const globe = (cut: Cutter) => {
  const { x, y, r } = WORLD
  // Its foot, and the half ring that it turns in
  cut(
    cells(
      x - 0.35,
      y + r,
      x + 0.35,
      y + r,
      x + 0.5,
      13,
      x + 2.2,
      15,
      x - 2.2,
      15,
      x - 0.5,
      13,
    ),
    { colors: BRASS, light: 0.5, cut: strips(0, 40), lead: 5 },
  )
  const turns = range(0, 20).map((i) => -2 + (i / 20) * Math.PI * 1.06)
  const along = (far: number, all: readonly number[]) =>
    all.flatMap((turn) => [x + Math.cos(turn) * far, y + Math.sin(turn) * far])
  cut(cells(...along(r + 0.62, turns), ...along(r + 0.2, turns.toReversed())), {
    colors: BRASS,
    light: 0.56,
    cut: fan(at(x), at(y), 30),
    lead: 5,
  })
  cut(ellipse(at(x), at(y), at(r), at(r), 48), {
    colors: ["#1f9aa8", "#2aa8b0", "#1a88a0", "#38b4b4"],
    light: glow(x - 1.2, y - 1.4, 5, 0.6, 0.92),
    unlit: 0.36,
    shines: true,
    cut: fan(at(x), at(y), 14, [at(1.6), at(3.1)]),
    lead: 7,
  })
  for (const [i, land] of LANDS.entries()) {
    cut(cells(...land.map((v, n) => v + (n % 2 ? y : x))), {
      colors: LAND,
      light: 0.88,
      unlit: 0.36,
      shines: true,
      isSoft: true,
      cut: shards(74, i + 2),
      lead: 5,
    })
  }
}

/** Carpets that were too long for any room, rolled up and stood in a corner. */
const carpets = (cut: Cutter) => {
  for (const [x, top, lean, colors] of [
    [24, 8.4, 0.7, ["#a84a78", "#b45684"]],
    [25.6, 7.2, 0.3, ["#3f8c84", "#4a988e"]],
    [27.1, 9, 0.5, ["#7a58a8", "#8664b4"]],
  ] as const) {
    beam(cut, [x, 15, x + lean, top], 34, {
      colors,
      light: 0.5,
      cut: strips(Math.PI / 2 + 0.3, 44),
    })
    cut(ellipse(at(x + lean), at(top), 35, 14, 18), {
      colors: BRASS,
      light: 0.5,
      cut: fan(at(x + lean), at(top), 7, [10]),
      lead: 4,
    })
  }
}

/** Chairs with three legs, on top of each other, as they might still come in useful. */
const chairs = (cut: Cutter) => {
  for (const [x, y, way] of [
    [5.6, 14, 1],
    [6.4, 11.4, -1],
  ]) {
    const u = (far: number) => x + way * far
    beam(cut, [u(-1), y, u(-1.2), y - 3.4], 6, { colors: WOOD })
    beam(cut, [u(1), y, u(0.9), y - 1.3], 6, { colors: WOOD })
    for (const v of [2, 2.7, 3.4])
      beam(cut, [u(-1.1), y - v, u(-0.5), y - v - 0.15], 5, { colors: WOOD })
    beam(cut, [u(-1.2), y - 1.3, u(1.1), y - 1.45], 8, { colors: WOOD })
  }
}

/** The Spare Room: whatever nobody could find a use for, and a whole world with it. */
export const spareRoom: Character = {
  hues: {
    wall: WALL,
    column: ["#b88848", "#a87a40"],
    niche: ["#96562c", "#a06034"],
    deep: ["#4a2a20", "#542f24"],
  },
  stone: ["#5a3a34", "#66423a", "#4e302c", "#704a3e"],
  window: null,
  windowsAt: [],
  shine: { x: at(WORLD.x), y: at(WORLD.y) },
  sun: { x: at(9), y: -500 },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  back(cut) {
    slab(cut, [0, 0, 32, 15], {
      colors: WALL,
      light: glow(WORLD.x, WORLD.y, 9, 0.3, 0.54),
      unlit: 0.62,
      cut: shards(150, 4),
      inner: 2.2,
    })
    chairs(cut)
    carpets(cut)
    globe(cut)
  },
}
