import { bricks } from "../cuts"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, level, range, slab, upright } from "./tools"

const PEARWOOD = ["#5c5240", "#665a44", "#524a3c"]
/** Close to each other, so that the wall stays one calm thing behind the pans. */
const FRONTS = ["#5a9488", "#66a090", "#4e887e", "#72a68c"]
const BRASS = ["#c89a50", "#d4a85c"]

/** How many drawers there are side by side in each row, from the top on. */
const ROWS = [4, 4, 3, 3, 2, 2]
const CABINET = { top: 4.7, width: 6.4, high: 1.72 }

/**
 * Where all that was ever weighed is kept: a cabinet that goes up to the roof. No
 * weights stand on it, as those are what one has to look out for here.
 */
const cabinet = (cut: Cutter, left: number) => {
  const { top, width, high } = CABINET
  const right = left + width
  slab(cut, [left - 0.3, top - 0.3, right + 0.3, 16], {
    colors: PEARWOOD,
    light: 0.42,
    cut: level(150),
    lead: 6,
  })
  slab(cut, [left - 0.55, top - 0.75, right + 0.55, top - 0.25], {
    colors: PEARWOOD,
    light: 0.48,
    cut: upright(140),
  })
  ROWS.forEach((count, row) => {
    const wide = width / count
    const y = top + row * high
    for (const column of range(0, count - 1)) {
      const x = left + column * wide
      slab(cut, [x + 0.12, y + 0.12, x + wide - 0.12, y + high - 0.12], {
        colors: FRONTS,
        light: 0.44,
        unlit: 0.5,
        shines: true,
        lead: 5,
      })
      cut(ellipse(at(x + wide / 2), at(y + high * 0.56), 11, 11, 10), {
        colors: BRASS,
        light: 0.5,
        lead: 4,
      })
    }
  })
}

/** Where all that the castle has was weighed, and written down, and put away. */
export const weighHouse: Character = {
  hues: {
    wall: ["#2e4038", "#34483e", "#2a3a34", "#3a4e42"],
    column: ["#566e5c", "#607a66"],
    niche: ["#445a4c", "#4c6454"],
    deep: ["#1c2a24", "#22322a"],
  },
  hasNave: false,
  back(cut) {
    // Only beside the great window
    for (const [left, right] of [
      [1, 8.4],
      [23.6, 31],
    ]) {
      slab(cut, [left, 1, right, 16], {
        colors: ["#30443a", "#374c42", "#2b3d36"],
        light: 0.4,
        unlit: 0.72,
        cut: bricks(170, 90, 4),
        inner: 2,
      })
    }
    cabinet(cut, 1.5)
    cabinet(cut, 24.1)
  },
}
