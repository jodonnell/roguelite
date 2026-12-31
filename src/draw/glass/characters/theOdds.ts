import { scatter } from "../noise"
import { bricks, fan, strips } from "../cuts"
import { box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam } from "./joinery"

const WHEEL = { x: at(16), y: at(4.75), wide: 148 }
const CHALK = { colors: ["#a8d0c8", "#b8dcd0"], light: 0.6, lead: 0 }
const WOOD = { colors: ["#8a6040", "#7a5238", "#986c46"], light: 0.5 }

/** Five lines for each five bets, all over the wall. */
const tallies = (cut: Cutter) => {
  let i = 0
  for (let y = 3.2; y < 12.4; y += 0.92) {
    for (let x = 1.6; x < 30.4; x += 1.62) {
      i += 1
      const isBehindWheel = Math.hypot(x - 15.6, y - 4.75) < 3.4
      if (isBehindWheel || scatter(i, 4) < 0.24) continue
      const count = 2 + Math.floor(scatter(i, 6) * 4)
      const [left, top] = [at(x), at(y) + scatter(i, 7) * 14]
      for (let one = 0; one < Math.min(4, count); one += 1) {
        const from = left + one * 11
        cut(limb([from + 2, top, from - 1, top + 30], [1.9]), CHALK)
      }
      if (count === 5) {
        cut(limb([left - 7, top + 25, left + 40, top + 5], [1.9]), CHALK)
      }
    }
  }
}

/** A stairwell of slate, with a wheel that has never once been fair. */
export const theOdds: Character = {
  hues: {
    wall: ["#243c4e", "#2a4558", "#1f3446", "#304c5a"],
    column: ["#3c5c6c", "#446474"],
    niche: ["#26405a", "#2c4860"],
    deep: ["#16283a", "#1a2e42"],
  },
  stone: ["#2c4058", "#334a62", "#26384e", "#3a5268"],
  window: null,
  shine: WHEEL,
  sun: { x: WHEEL.x, y: -300 },
  hasNave: false,
  hasLamps: false,
  hasRoses: false,
  back(cut) {
    cut(box(0, 0, at(32), at(14)), {
      colors: ["#263e50", "#2c475a", "#213648", "#32505e"],
      light: (x, y) =>
        0.43 +
        0.24 *
          Math.exp(-((x - WHEEL.x) ** 2 / 170000 + (y - at(7)) ** 2 / 150000)),
      unlit: 0.62,
      cut: bricks(168, 112, 6),
      inner: 2.4,
    })
    tallies(cut)
    // The post that the wheel turns on
    beam(cut, [16, 6, 16, 12], 0.4, WOOD)
    beam(cut, [16, 9.4, 14.6, 12], 0.24, WOOD)
    beam(cut, [16, 9.4, 17.4, 12], 0.24, WOOD)
    cut(ellipse(WHEEL.x, WHEEL.y, WHEEL.wide, WHEEL.wide, 40), {
      colors: WOOD.colors,
      light: 0.58,
      cut: fan(WHEEL.x, WHEEL.y, 24),
      lead: 6,
    })
    cut(ellipse(WHEEL.x, WHEEL.y, WHEEL.wide - 22, WHEEL.wide - 22, 40), {
      colors: ["#5cd8c4", "#ffd06a", "#b088f0", "#8ae8a0", "#ff9ec8"],
      light: 0.92,
      unlit: 0.45,
      cut: fan(WHEEL.x, WHEEL.y, 12, [40]),
      shines: true,
      lead: 5,
    })
    cut(ellipse(WHEEL.x, WHEEL.y, 22, 22, 18), {
      colors: ["#ffe6a0"],
      light: 0.9,
      lead: 5,
    })
    // What stops it, always one too late
    cut(
      [
        WHEEL.x - 16, WHEEL.y - WHEEL.wide - 26, WHEEL.x + 16,
        WHEEL.y - WHEEL.wide - 26, WHEEL.x, WHEEL.y - WHEEL.wide + 26,
      ], // prettier-ignore
      { colors: ["#ffb45a"], light: 0.7, lead: 5 },
    )
    // Slips of those who were sure
    for (let i = 0; i < 16; i += 1) {
      const x = at(9.2) + i * 54
      if (Math.abs(x - WHEEL.x) < 190) continue
      const y = at(9.6) + scatter(i, 3) * 70
      const lean = (scatter(i, 5) - 0.5) * 16
      cut([x + lean, y, x + 26 + lean, y + 3, x + 26, y + 42, x, y + 39], {
        colors: ["#c8c0a0", "#b8b498"],
        light: 0.5,
        cut: strips(1.57, 14),
        lead: 3,
        inner: 1.2,
      })
    }
  },
}
