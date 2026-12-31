import { scatter } from "../noise"
import { fan, shards, strips } from "../cuts"
import { ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, cells } from "./joinery"

const CHINA = ["#c0688a", "#b45c80", "#cc7894", "#a85078"]
const NIGHT = ["#1c1a48", "#221e52", "#191c44"]
const GOLD = ["#a87a2c", "#b98a34", "#96692a", "#c49a40"]
const SLOT = { x: at(16), y: at(2.4) }

/** What lies outside of the pig: a dark shelf, on which it has its feet. */
const outside = (cut: Cutter) => {
  const night = {
    colors: NIGHT,
    light: 0.24,
    unlit: 0.8,
    cut: shards(150, 4),
    lead: 9,
    isSoft: false,
  }
  // Over its back, with both of its ears
  cut(
    cells([
      0, 0, 32, 0, 32, 6.7, 30.4, 6.5, 29.3, 6.2, 28.8, 5.2, 28, 4.3, 27, 3.4,
      26.9, 2, 26.2, 0.7, 24.9, 1.1, 23.6, 1.9, 22.2, 1.35, 22, 0.5, 21, 0.2,
      19.6, 1, 18, 0.7, 13, 0.7, 9.5, 1.3, 6.4, 2.7, 4.2, 4.6, 3.1, 6.6, 2.6,
      7.1, 0, 7.1,
    ]),
    night,
  )
  // Under its belly, between its legs
  cut(
    cells([
      0, 18, 0, 11.9, 2.5, 11.9, 3.8, 12.8, 4.6, 14.2, 4.8, 16.3, 5.4, 17.1,
      11.4, 17.1, 12, 16.4, 13.4, 15.9, 18.6, 15.9, 20, 16.4, 20.6, 17.1, 26.6,
      17.1, 27.3, 16.3, 27.4, 13.6, 28.4, 12.1, 32, 11.9, 32, 18,
    ]),
    night,
  )
  cut(cells([0, 17.1, 32, 17.1, 32, 18, 0, 18]), {
    colors: ["#3c2a4c", "#46304e", "#352648"],
    light: 0.34,
    unlit: 0.75,
    cut: strips(0, 210),
    lead: 6,
  })
}

/** Its face and its tail, as they are painted on the china. */
const face = (cut: Cutter) => {
  const line = { colors: ["#2c1030"], light: 0.16, unlit: 0.9, lead: 3 }
  const inside = { colors: ["#8c3c68", "#7c345e"], light: 0.4, lead: 5 }
  cut(cells([25.2, 2, 26.1, 1.2, 26.5, 2.7, 25.9, 3.1]), inside)
  cut(cells([20.3, 1.7, 21.5, 0.8, 21.8, 1.9, 21.1, 2.3]), inside)
  // It smiles in its sleep.
  const lid = [24.3, 3.9, 24.6, 4.35, 25.1, 4.55, 25.6, 4.4, 25.95, 4]
  cut(limb(cells(lid), [5, 11, 13, 11, 5]), line)
  for (const [x, y, way] of [
    [24.6, 4.4, -0.25],
    [25.1, 4.6, 0],
    [25.6, 4.45, 0.25],
  ]) {
    cut(limb(cells([x, y, x + way, y + 0.5]), [6, 3]), line)
  }
  cut(
    limb(cells([28.9, 6.75, 29.8, 7.25, 31, 7.3, 31.9, 7]), [4, 9, 9, 4]),
    line,
  )
  cut(ellipse(at(27.6), at(5.9), 34, 22, 18), {
    colors: ["#e88aa0"],
    light: 0.58,
    lead: 4,
  })
  // The tail is one curl, over the way in.
  const curl = Array.from({ length: 24 }, (_, i) => {
    const turn = 1.1 - i * 0.4
    const far = 1.5 - i * 0.052
    return [1.75 + Math.cos(turn) * far, 5.6 + Math.sin(turn) * far]
  }).flat()
  cut(limb(cells(curl), [19, 19, 18, 18, 17, 17, 16, 15, 14, 13]), {
    colors: ["#cc7894", "#b45c80"],
    light: 0.52,
    cut: strips(0.5, 60),
    lead: 4.5,
  })
}

const penny = (cut: Cutter, x: number, y: number, i: number) => {
  const wide = 27 + scatter(i, 3) * 11
  cut(ellipse(x, y, wide, 11 + scatter(i, 4) * 6, 14), {
    colors: [GOLD[i % GOLD.length]],
    light: 0.46 + scatter(i, 5) * 0.14,
    unlit: 0.72,
    lead: 3.6,
  })
}

/** The hill of money. What is seen of it is where one can stand. */
const hill = (cut: Cutter) => {
  cut(cells([7, 16, 8, 15, 14, 9, 18, 9, 24, 15, 25, 16]), {
    colors: ["#7a5528", "#87602a", "#6c4a2a"],
    light: 0.4,
    unlit: 0.72,
    cut: shards(46, 8),
    lead: 5,
  })
  const steps = [13.6, 12.6, 11.6, 10.6, 9.6, 8.6]
  let i = 0
  for (let row = 5; row >= 0; row -= 1) {
    const from = steps[row] + 0.45
    const to = 32 - steps[row] - 0.45
    for (let x = from; x <= to; x += 0.74) {
      i += 1
      const y = 9 + row + 0.24 + (row > 0 ? scatter(i, 6) * 0.5 : 0.03)
      penny(cut, at(Math.min(to, x)), at(y), i)
    }
  }
  // The topmost pennies shine, and one walks on them.
  cut(limb(cells([7, 16, 8, 15, 14, 9, 18, 9, 24, 15, 25, 16]), [8]), {
    colors: ["#ffd564", "#ffc23e", "#ffe08a", "#f5ae32"],
    light: 1.02,
    unlit: 0.86,
    cut: strips(0, 44),
    inner: 3.2,
    lead: 5,
  })
}

export const goldenNook: Character = {
  hues: {
    wall: ["#5a2b56", "#64305a", "#4e2852", "#6d3660"],
    column: ["#74466c", "#6a3f66"],
    niche: ["#5a3a6c", "#663f62"],
    deep: ["#331c40", "#3b2046"],
  },
  stone: CHINA,
  stoneCut: shards(92, 7),
  window: null,
  shine: { x: SLOT.x, y: at(4) },
  sun: { x: SLOT.x, y: -300 },
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  hasRoses: false,
  back(cut) {
    // The hollow of the pig, turned on a wheel: rings that go round it
    cut(ellipse(at(15.7), at(8.4), at(12.4), at(6.2), 48), {
      colors: ["#633060", "#6d3666", "#58295a", "#783f6a"],
      light: (x, y) =>
        0.26 +
        0.22 *
          Math.exp(-((x - SLOT.x) ** 2 / 90000 + (y - at(3)) ** 2 / 180000)),
      unlit: 0.62,
      cut: (x, y) =>
        Math.floor((y - ((x - at(15.7)) / at(12.4)) ** 2 * 90 + 400) / 74) *
          40 +
        Math.floor((x + Math.floor(y / 74) * 53) / 190),
      inner: 2.6,
    })
    // Daylight, as wide as a penny
    cut(cells([14.2, 2.6, 17.8, 2.6, 21.6, 13, 10.4, 13]), {
      colors: ["#d8a458", "#e0b468", "#c88f58", "#d89a70"],
      light: (_, y) => 0.72 - (y / at(13)) * 0.3,
      unlit: 0.6,
      shines: true,
      cut: fan(SLOT.x, at(-6), 90),
      lead: 3,
      inner: 2,
    })
    // The holes of its nose, seen from inside
    for (const x of [27.6, 29.5]) {
      cut(ellipse(at(x), at(9), 32, 44, 18), {
        colors: ["#7aa6d8", "#90b8e0", "#6894cc"],
        light: 0.8,
        unlit: 0.5,
        shines: true,
        cut: fan(at(x), at(9), 5),
        lead: 7,
      })
    }
  },
  front(cut) {
    outside(cut)
    // The slot
    cut(cells([14.1, 0.75, 17.9, 0.75, 17.9, 3, 14.1, 3]), {
      colors: ["#e8c078", "#f0d090"],
      light: 0.8,
      shines: true,
      cut: strips(0, 76),
      lead: 7,
    })
    face(cut)
    hill(cut)
  },
}
