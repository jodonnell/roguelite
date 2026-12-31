import { bricks } from "../cuts"
import { scatter } from "../noise"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, cells, glow, level, range, slab } from "./tools"

const LATH = ["#7a5a4a", "#866452", "#6c4e42"]
const DUST = ["#6a5470", "#765e7c", "#5e4a66"]
/** The bulbs that somebody has strung along here, so as not to trip again. */
const BULBS = [
  [4, 5.6],
  [11, 4.6],
  [18.5, 5.4],
  [26, 4.3],
  [35, 5.2],
  [44, 4.6],
  [53, 5.6],
  [60, 4.4],
] as const

/** Plaster that was pressed through laths, and has never been seen by a guest. */
const laths = (cut: Cutter) => {
  slab(cut, [0, 0, 64, 18], {
    colors: DUST,
    light: (x, y) =>
      Math.max(
        ...BULBS.map(([u, v]) => glow(u, v + 0.5, 4.6, 0.26, 0.56)(x, y)),
      ),
    unlit: 0.8,
    cut: bricks(170, 47, 4),
    lead: 4.4,
    inner: 2.4,
  })
  for (const x of [2.6, 9.4, 15.6, 22.4, 31, 40.8, 49.4, 56, 62]) {
    slab(cut, [x, 0, x + 0.62, 18], {
      colors: LATH,
      light: 0.42,
      unlit: 0.75,
      cut: level(130),
      lead: 5,
    })
  }
}

/** A picture that nobody has hung yet, with its face to the wall. */
const leaning = (
  cut: Cutter,
  x: number,
  y: number,
  w: number,
  h: number,
  by: number,
) => {
  cut(cells(x, y, x + by, y - h, x + by + w, y - h, x + w, y), {
    colors: ["#94805e", "#a08a68", "#88745a"],
    light: 0.48,
    unlit: 0.75,
    cut: (px, py) => Math.floor(px / 74) + Math.floor(py / 66) * 9,
    lead: 5,
    inner: 2,
  })
  for (const [a, b] of [
    [0.06, 0.06],
    [w - 0.06, w - 0.06],
  ]) {
    beam(cut, [x + a, y, x + b + by, y - h], 7, { colors: LATH, light: 0.5 })
  }
  for (const v of [0.05, h / 2, h - 0.05]) {
    const lean = (by * v) / h
    beam(cut, [x + lean, y - v, x + w + lean, y - v], 7, {
      colors: LATH,
      light: 0.52,
    })
  }
}

/** Somebody has drawn a hand here, and how often it knocks: two, one, three. */
const knuckles = (cut: Cutter, x: number, y: number) => {
  const chalk = {
    colors: ["#f0e4f4", "#fff4e8"],
    light: 0.92,
    unlit: 0.9,
    lead: 2.6,
  }
  cut(
    cells(
      x,
      y,
      x + 0.12,
      y - 0.6,
      x + 0.9,
      y - 0.7,
      x + 1.06,
      y - 0.06,
      x + 0.8,
      y + 0.5,
      x + 0.2,
      y + 0.46,
    ),
    {
      ...chalk,
      cut: (px) => Math.floor((px - at(x)) / 14),
      inner: 1.8,
    },
  )
  for (const u of [1.6, 1.86, 2.7, 3.54, 3.8, 4.06]) {
    beam(cut, [x + u, y - 0.6, x + u + 0.04, y + 0.36], 3, chalk)
  }
}

/** Behind the wall that the portraits hang on: laths, props and dust. */
export const backOfPictures: Character = {
  hues: {
    wall: DUST,
    column: LATH,
    niche: DUST,
    deep: ["#2c2038"],
  },
  stone: ["#5c4a58", "#665262", "#52424f", "#705a68"],
  stoneCut: bricks(118, 60, 9),
  window: null,
  shine: { x: at(26), y: at(4.8) },
  sun: { x: at(32), y: -500 },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  hasLamps: false,
  boards: LATH,
  back(cut) {
    laths(cut)
    knuckles(cut, 27.4, 8.6)
    // Props that keep the gallery from falling into this
    for (const [x, y, u, v] of [
      [3, 13, 8.6, 4.6],
      [17, 14, 21.6, 5],
      [38.6, 9, 33.5, 3.4],
      [50.6, 14, 45, 5.2],
      [61, 12, 56.8, 4],
    ]) {
      beam(cut, [x, y, u, v], 13, {
        colors: LATH,
        light: 0.48,
        cut: (px, py) => Math.floor((px + py) / 120),
      })
    }
    leaning(cut, 22.8, 12, 2.4, 2.9, 0.5)
    leaning(cut, 41.4, 11, 2.2, 2.2, 0.4)
    leaning(cut, 10.4, 11.4, 1.6, 2, 0.4)
    // What holds up the boards
    for (const [x, y] of [
      [20.6, 10.4],
      [22.4, 10.4],
      [46.5, 11.4],
      [47.6, 11.4],
    ]) {
      beam(cut, [x, y, x, 14], 8, { colors: LATH, light: 0.46 })
    }
    // Wires, and the bulbs on them
    BULBS.slice(1).forEach(([x, y], i) => {
      const [u, v] = BULBS[i]
      const points = range(0, 6).flatMap((k) => {
        const part = k / 6
        return [
          u + (x - u) * part,
          v - 0.5 + (y - v) * part + Math.sin(part * Math.PI) * 0.7,
        ]
      })
      beam(cut, points, 2.4, { colors: ["#3c2c4c"], light: 0.4, lead: 2.6 })
    })
    BULBS.forEach(([x, y], i) => {
      cut(ellipse(at(x), at(y), 17, 22, 20), {
        colors: scatter(i, 2) > 0.24 ? ["#ffd27c", "#ffe09c"] : ["#6a5a7c"],
        light: scatter(i, 2) > 0.24 ? 0.86 : 0.4,
        unlit: 0.9,
        shines: scatter(i, 2) > 0.24,
        cut: (_, py) => (py > at(y) ? 0 : 1),
        lead: 4.4,
        inner: 1.8,
      })
      slab(cut, [x - 0.15, y - 0.56, x + 0.15, y - 0.3], {
        colors: ["#a88a4c"],
        light: 0.5,
        lead: 3.4,
      })
    })
  },
}
