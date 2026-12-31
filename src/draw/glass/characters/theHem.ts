import { scatter } from "../noise"
import { fan, strips } from "../cuts"
import { box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, shelf } from "./joinery"

const MOON = { x: at(16), y: at(5.1) }
const WOOD = { colors: ["#7a5470", "#6e4a66", "#865e78"], light: 0.48 }
const THREADS = [
  "#5c8ac0", "#c08a50", "#5ca08c", "#b06a98", "#8a70c0", "#b8a050",
] // prettier-ignore

/** Spools that stand on a shelf, each with some thread left on it. */
const spools = (cut: Cutter, from: number, to: number, y: number) => {
  for (let x = from, i = 0; x < to; x += 0.74, i += 1) {
    const high = 26 + scatter(i, y) * 22
    const color = THREADS[Math.floor(scatter(i, y + 3) * THREADS.length)]
    const [left, foot] = [at(x), at(y)]
    cut(box(left + 3, foot - high - 6, 26, high + 2), {
      colors: [color],
      light: 0.52,
      unlit: 0.66,
      cut: strips(1.5, 8),
      lead: 3.4,
      inner: 1.2,
    })
    for (const top of [foot - high - 12, foot - 7]) {
      cut(box(left - 2, top, 36, 7), { ...WOOD, light: 0.56, lead: 3 })
    }
  }
}

/** A bolt of cloth that leans on the wall. */
const bolt = (cut: Cutter, x: number, long: number, i: number) => {
  const color = THREADS[i % THREADS.length]
  const lean = i % 2 ? 0.34 : -0.28
  cut(limb([at(x), at(13), at(x + lean), at(13 - long)], [21, 21]), {
    colors: [color],
    light: 0.46,
    unlit: 0.66,
    cut: strips(0.1, 14),
    lead: 5,
    inner: 1.6,
  })
  cut(ellipse(at(x + lean), at(13 - long), 21, 9, 16), {
    colors: ["#d8c8d8"],
    light: 0.56,
    cut: fan(at(x + lean), at(13 - long), 1, [5, 10]),
    lead: 3.4,
  })
}

/** An attic for all that was cut off. */
export const theHem: Character = {
  hues: {
    wall: ["#3e2c5c", "#463264", "#362652", "#4e386a"],
    column: ["#604a80", "#685288"],
    niche: ["#34285c", "#3b2e64"],
    deep: ["#241a40", "#2a1f48"],
  },
  stone: ["#40305e", "#483868", "#382954", "#50406e"],
  window: null,
  shine: MOON,
  sun: { x: MOON.x, y: -340 },
  hasNave: false,
  hasLamps: false,
  hasRoses: false,
  back(cut) {
    cut(box(0, 0, at(32), at(14)), {
      colors: ["#43305f", "#4b3768", "#3a2956", "#553f70"],
      light: (x, y) =>
        0.43 +
        0.26 *
          Math.exp(-((x - MOON.x) ** 2 / 210000 + (y - at(7)) ** 2 / 170000)),
      unlit: 0.62,
      cut: strips(0, 74),
      inner: 2.2,
    })
    // The moon, seen through a button
    cut(ellipse(MOON.x, MOON.y, 138, 138, 40), {
      ...WOOD,
      light: 0.56,
      cut: fan(MOON.x, MOON.y, 22),
      lead: 6,
    })
    cut(ellipse(MOON.x, MOON.y, 112, 112, 40), {
      colors: ["#e8dcff", "#ffe8f4", "#c8b8ff", "#fff4d8"],
      light: 0.92,
      unlit: 0.45,
      cut: fan(MOON.x, MOON.y, 11, [58]),
      shines: true,
      lead: 5,
    })
    for (const [x, y] of [
      [-24, -24],
      [24, -24],
      [-24, 24],
      [24, 24],
    ]) {
      cut(ellipse(MOON.x + x, MOON.y + y, 12, 12, 14), {
        colors: ["#4a3a78"],
        light: 0.4,
        lead: 4,
      })
    }
    // Rafters
    for (const [x1, y1, x2, y2] of [
      [5.4, 10.6, 15.8, 2.4],
      [26.6, 10.6, 16.2, 2.4],
    ]) {
      beam(cut, [x1, y1 + 0.6, x2, y2 + 0.6], 0.34, WOOD)
    }
    beam(cut, [9.4, 7.9, 22.6, 7.9], 0.3, WOOD)
    // Ribbons that hang from it
    for (let i = 0; i < 11; i += 1) {
      const x = 10.2 + i * 1.12
      if (Math.abs(x - 19.3) < 0.8) continue
      const long = 0.9 + scatter(i, 8) * 1.7
      const sway = (scatter(i, 9) - 0.5) * 0.5
      const line = [x, 8.05, x + sway, 8 + long / 2, x, 8 + long].map(at)
      cut(limb(line, [7, 6, 5]), {
        colors: [THREADS[i % THREADS.length]],
        light: 0.52,
        unlit: 0.66,
        cut: strips(1.4, 30),
        lead: 3.4,
        inner: 1.4,
      })
    }
    shelf(cut, 6.6, 11, 11.1, WOOD)
    spools(cut, 6.9, 10.6, 11.1)
    shelf(cut, 21.4, 25.4, 10.6, WOOD)
    spools(cut, 21.7, 25, 10.6)
    for (const [x, long, i] of [
      [2.2, 2.1, 0],
      [3.1, 1.7, 3],
      [4, 2.3, 4],
      [22.2, 1.9, 1],
      [23.2, 2, 2],
      [27.6, 2.2, 5],
      [28.6, 1.8, 0],
    ]) {
      bolt(cut, x, long, i)
    }
  },
}
