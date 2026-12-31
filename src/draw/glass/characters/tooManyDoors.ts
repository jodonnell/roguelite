import { bricks, fan, strips } from "../cuts"
import { arch, box, ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at } from "./joinery"

const TRIM = ["#9a7a5a", "#8c6e54", "#a88662"]
const BRASS = { colors: ["#d8b060"], light: 0.6, lead: 3.4 }
const FAN = { x: at(16), y: at(8.6) }

type Door = Readonly<{
  x: number
  wide: number
  high: number
  colors: readonly string[]
  /** Of its pane, as somebody else lives behind each. */
  glass: readonly string[]
}>
/** Eight that lead nowhere, in all sizes. The ninth place is empty. */
const DOORS: readonly Door[] = [
  {
    x: 2.5,
    wide: 1.5,
    high: 2.4,
    colors: ["#5a7a5c", "#527054"],
    glass: ["#ffd070", "#ffe09a"],
  },
  {
    x: 5.4,
    wide: 2,
    high: 3.9,
    colors: ["#7a5088", "#6e487c"],
    glass: ["#a8d8ff", "#8ac4ff"],
  },
  {
    x: 8.3,
    wide: 1.2,
    high: 1.9,
    colors: ["#94643c", "#885a38"],
    glass: ["#ffb060", "#ffc878"],
  },
  {
    x: 11,
    wide: 2.3,
    high: 4.4,
    colors: ["#3c6a86", "#366078"],
    glass: ["#ffe09a", "#ffcf7a"],
  },
  {
    x: 13.9,
    wide: 1.4,
    high: 2.9,
    colors: ["#8c5068", "#80485e"],
    glass: ["#c0b0ff", "#d4c8ff"],
  },
  {
    x: 21.6,
    wide: 2.1,
    high: 4.2,
    colors: ["#8a7a40", "#7e703c"],
    glass: ["#9ae0c0", "#b8f0d4"],
  },
  {
    x: 24.6,
    wide: 1.3,
    high: 2.2,
    colors: ["#4c5c98", "#44548a"],
    glass: ["#ffd070", "#ffe09a"],
  },
  {
    x: 27.2,
    wide: 1.8,
    high: 2.7,
    colors: ["#4a7c78", "#42706e"],
    glass: ["#f0a8d0", "#ffc4e0"],
  },
]
const GAP = { x: 18.5, wide: 1.5, high: 2.1 }

const doorway = (cut: Cutter, { x, wide, high, colors, glass }: Door) => {
  const [middle, floor] = [at(x), at(13)]
  cut(arch(middle, floor, at(wide) + 40, at(high) + 22), {
    colors: TRIM,
    light: 0.46,
    unlit: 0.68,
    cut: fan(middle, floor - at(high) / 2, 15),
    lead: 5,
  })
  cut(arch(middle, floor, at(wide), at(high)), {
    colors,
    light: 0.44,
    unlit: 0.68,
    cut: strips(0, at(wide) / 4.4),
    lead: 5,
    inner: 2.6,
  })
  cut(
    ellipse(middle + at(wide) * 0.32, floor - at(high) * 0.42, 8, 8, 12),
    BRASS,
  )
  // A pane over eye height, as somebody might knock. There is a light on behind it.
  const [size, eyes] = [at(wide) * 0.29, floor - at(high) * 0.7]
  cut(ellipse(middle, eyes, size, size, 20), {
    colors: glass,
    light: 1,
    unlit: 0.36,
    cut: fan(middle, eyes, 6, [size * 0.45]),
    shines: true,
    lead: 5,
  })
  // It comes out under the door as well.
  cut(box(middle - at(wide) / 2 + 5, floor - 20, at(wide) - 10, 10), {
    colors: glass,
    light: 1.05,
    unlit: 0.3,
    cut: strips(0, 44),
    shines: true,
    lead: 4,
  })
}

/** A passage of doors that were painted by somebody who loved doors. */
export const tooManyDoors: Character = {
  hues: {
    wall: ["#3c3a62", "#43416c", "#343258", "#4a4672"],
    column: ["#5c5884", "#64608c"],
    niche: ["#33305c", "#3a3664"],
    deep: ["#221f42", "#28254a"],
  },
  stone: ["#3c3560", "#443c6a", "#352e56", "#4b4470"],
  window: null,
  shine: FAN,
  sun: { x: FAN.x, y: 0 },
  hasNave: false,
  hasLamps: false,
  hasRoses: false,
  back(cut) {
    cut(box(0, at(6), at(32), at(8)), {
      colors: ["#413e6a", "#484574", "#393660", "#4e4a78"],
      light: (x) => 0.43 + 0.2 * Math.exp(-((x - FAN.x) ** 2) / 420000),
      unlit: 0.62,
      cut: strips(0, 60),
      inner: 2,
    })
    // A fanlight over nothing at all
    cut([...arch(FAN.x, FAN.y, 380, 190)], {
      colors: TRIM,
      light: 0.56,
      cut: fan(FAN.x, FAN.y, 26),
      lead: 6,
    })
    cut([...arch(FAN.x, FAN.y - 12, 330, 165)], {
      colors: ["#8ac4ff", "#ffe09a", "#a8d8ff", "#ffcf7a", "#c0b0ff"],
      light: 0.95,
      unlit: 0.45,
      cut: fan(FAN.x, FAN.y - 8, 18, [70, 124]),
      shines: true,
      lead: 5,
    })
    for (const door of DOORS) doorway(cut, door)
    // Where one was: bare bricks, and a paler edge
    const [x, floor] = [at(GAP.x), at(13)]
    cut(arch(x, floor, at(GAP.wide) + 34, at(GAP.high) + 18), {
      colors: ["#8a86b0", "#7e7aa4"],
      light: 0.5,
      cut: fan(x, floor - 60, 13),
      lead: 5,
    })
    cut(arch(x, floor, at(GAP.wide), at(GAP.high)), {
      colors: ["#5a3f52", "#644858", "#51384a"],
      light: 0.36,
      cut: bricks(40, 22, 3),
      lead: 4,
      inner: 2,
    })
    // A mat for each, all of them worn out by one pair of feet
    for (const { x: middle, wide } of [...DOORS, GAP]) {
      cut(box(at(middle - wide / 2), at(12.86), at(wide), at(0.16)), {
        colors: ["#8a6a4c"],
        light: 0.44,
        lead: 3.4,
      })
    }
  },
}
