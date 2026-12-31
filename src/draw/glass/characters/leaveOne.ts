import { bricks, fan } from "../cuts"
import { scatter } from "../noise"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, cells, glow, range, slab } from "./tools"

const EARTH = ["#5c4a44", "#66534b", "#52423e", "#705c50"]
/** All that a castle loses in the course of its life ends up under its floor. */
const LAYERS = ["#6e4c48", "#5c5470", "#7a5e4a", "#4e5a66", "#6a4e62"]
const GOLD = ["#b8924c", "#c89f58"]
const BONE = ["#b0a488", "#beb296"]
const PIT = { x: 19.5, y: 14 }

const layers = (x: number, y: number) => {
  const by = y + Math.sin(x / 260 + 1) * 30 + Math.sin(x / 90) * 9
  const row = Math.floor(by / 76)
  return (
    row * 60 + Math.floor((x + scatter(row, 4) * 200) / (118 + (row % 3) * 40))
  )
}

const cup = (cut: Cutter, x: number, y: number, size = 1) => {
  cut(
    cells(
      ...[
        [-0.5, -1],
        [0.5, -1],
        [0.34, -0.42],
        [0.1, -0.28],
        [0.1, -0.1],
        [0.32, 0],
        [-0.32, 0],
        [-0.1, -0.1],
        [-0.1, -0.28],
        [-0.34, -0.42],
      ].flatMap(([a, b]) => [x + a * size, y + b * size]),
    ),
    { colors: GOLD, light: 0.55, unlit: 0.8, lead: 4.4 },
  )
}
const comb = (cut: Cutter, x: number, y: number) => {
  slab(cut, [x, y, x + 1.1, y + 0.24], { colors: BONE, light: 0.5, lead: 4 })
  for (const i of range(0, 5)) {
    slab(
      cut,
      [x + 0.04 + i * 0.185, y + 0.24, x + 0.14 + i * 0.185, y + 0.72],
      {
        colors: BONE,
        light: 0.48,
        lead: 2.8,
      },
    )
  }
}
const spoon = (cut: Cutter, x: number, y: number) => {
  beam(cut, [x, y, x + 1.3, y - 0.5], 4, { colors: ["#8088a8"], light: 0.52 })
  cut(ellipse(at(x + 1.55), at(y - 0.6), 21, 14, 18), {
    colors: ["#8c94b4"],
    light: 0.54,
    lead: 4,
  })
}
const boot = (cut: Cutter, x: number, y: number) =>
  cut(
    cells(
      x,
      y - 1.2,
      x + 0.6,
      y - 1.2,
      x + 0.62,
      y - 0.5,
      x + 1.25,
      y - 0.3,
      x + 1.3,
      y,
      x,
      y,
    ),
    {
      colors: ["#6c4438", "#7a5042"],
      light: 0.5,
      cut: (_, py) => Math.floor(py / 34),
      lead: 4.6,
      inner: 2,
    },
  )
/** Someone who was asked to wait here, and is good at it. */
const skull = (cut: Cutter, x: number, y: number) => {
  cut(
    cells(
      x - 0.5,
      y - 0.6,
      x - 0.36,
      y - 1,
      x,
      y - 1.14,
      x + 0.36,
      y - 1,
      x + 0.5,
      y - 0.6,
      x + 0.34,
      y - 0.3,
      x + 0.28,
      y,
      x - 0.28,
      y,
      x - 0.34,
      y - 0.3,
    ),
    { colors: BONE, light: 0.55, unlit: 0.8, lead: 4.4 },
  )
  for (const way of [-1, 1]) {
    cut(ellipse(at(x + way * 0.18), at(y - 0.56), 7, 8, 12), {
      colors: ["#3c2c40"],
      light: 0.34,
      lead: 2.6,
    })
  }
}

/** Marks that a nail has made: two, one, three. */
const scratches = (cut: Cutter, x: number, y: number) => {
  for (const [i, u] of [0, 0.34, 1.25, 2.16, 2.5, 2.84].entries()) {
    const slant = scatter(i, 5) * 0.12 - 0.06
    beam(cut, [x + u, y, x + u + slant, y + 1.05], [2, 5, 2], {
      colors: ["#d0bc98"],
      light: 0.6,
      unlit: 0.9,
      lead: 2.6,
    })
  }
}

/** A pit under the floor, with a cut through all that was ever lost there. */
export const leaveOne: Character = {
  hues: { wall: EARTH, column: EARTH, niche: EARTH, deep: ["#2a2026"] },
  stone: ["#5a4640", "#64504a", "#503e3a", "#6e5a4e"],
  stoneCut: bricks(108, 54, 3),
  window: null,
  shine: { x: at(PIT.x), y: at(PIT.y) },
  sun: { x: at(17), y: -400 },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  hasLamps: false,
  boards: ["#a8785c", "#b8886a"],
  back(cut) {
    slab(cut, [0, 0, 32, 18], {
      colors: LAYERS,
      light: glow(PIT.x, PIT.y, 11, 0.26, 0.62),
      unlit: 0.8,
      cut: layers,
      lead: 4.6,
      inner: 2.6,
    })
    // The hole that one came by
    cut(ellipse(at(17), at(1), at(2), at(0.6), 28), {
      colors: ["#8c8ac4", "#9c9ad2"],
      light: 0.72,
      unlit: 0.9,
      shines: true,
      cut: fan(at(17), at(1), 9),
      lead: 5,
      inner: 2,
    })
    cup(cut, 9.4, 5.2, 1.1)
    comb(cut, 22.6, 4.6)
    spoon(cut, 12.6, 6.6)
    boot(cut, 25.2, 6.4)
    skull(cut, 4.6, 4)
    cup(cut, 24.3, 9.6, 0.8)
    spoon(cut, 17.4, 5.2)
    comb(cut, 14.6, 10.3)
    scratches(cut, 19.2, 9.2)
    // A ladder that is one step short of being useful
    for (const x of [12.2, 13.7]) {
      beam(cut, [x, 8.3, x + 0.1, 12], 6, { colors: ["#8a664c"], light: 0.5 })
    }
    for (const y of [9.2, 10.1, 11]) {
      beam(cut, [12.2, y, 13.8, y], 5, { colors: ["#8a664c"], light: 0.5 })
    }
  },
}
