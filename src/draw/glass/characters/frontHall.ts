import {
  BEYOND,
  DOOR,
  FAN,
  fanPane,
  HOOKS,
  RAILS,
  SHELF,
} from "@/src/draw/entrance/places"
import { bricks, fan, strips } from "../cuts"
import { arch, box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"

const STONE = ["#6c5a86", "#76628e", "#62527c"]
const WOOD = ["#5a3c56", "#64445c", "#503650"]
const BRASS = ["#c8923c", "#b8843a"]
/** The evening, from the sky down to where the sun goes under. */
const EVENING = [
  { to: 0.3, colors: ["#6a58b8", "#7860bc", "#5c50ac"], light: 0.8 },
  { to: 0.55, colors: ["#c46aa4", "#b8609c", "#d07aa8"], light: 0.95 },
  { to: 0.78, colors: ["#f29a5c", "#ec8c58", "#f6aa64"], light: 1.1 },
  { to: 1, colors: ["#ffcf72", "#ffc25e", "#ffdc8c"], light: 1.25 },
]

/** The far wall gets darker, the farther it is from the front door. */
const dusk = (near: number, far: number) => (x: number, y: number) =>
  far +
  (near - far) *
    Math.exp(-((x - DOOR.x) ** 2 + ((y - 640) * 1.2) ** 2) / 620 ** 2)

/** A tall window beside the door, with all of the evening in it. */
const sidelight = (cut: Cutter, x: number) => {
  const [wide, high, foot] = [78, 430, 860]
  cut(arch(x, foot + 12, wide + 30, high + 30), {
    colors: STONE,
    light: 0.56,
    cut: bricks(70, 52, 5),
    lead: 6,
  })
  let from = 0
  for (const { to, colors, light } of EVENING) {
    const top = foot - high * (1 - from)
    const points =
      from === 0
        ? arch(x, foot - high * (1 - to), wide, high * to)
        : box(x - wide / 2, top, wide, high * (to - from))
    cut(points, {
      colors,
      light,
      unlit: 0.6,
      shines: true,
      cut: strips(0, wide / 2),
      lead: 4,
    })
    from = to
  }
}

const rail = (cut: Cutter, y: number) => {
  const wide = HOOKS.apart * HOOKS.count
  cut(box(HOOKS.from - HOOKS.apart / 2, y - 16, wide, 30), {
    colors: WOOD,
    light: dusk(0.66, 0.4),
    cut: strips(0, HOOKS.apart * 2),
    lead: 5,
  })
  for (let i = 0; i < HOOKS.count; i += 1) {
    const x = HOOKS.from + i * HOOKS.apart
    cut(limb([x, y - 4, x, y + 20, x + 12, y + 26, x + 17, y + 14], [4]), {
      colors: BRASS,
      light: 0.62,
      lead: 3,
    })
  }
}

/** An oval of brass on the wall, and in it somebody who was here first. */
const ancestor = (cut: Cutter, x: number, y: number, paint: string[]) => {
  cut(ellipse(x, y, 116, 146, 36), {
    colors: BRASS,
    light: 0.72,
    cut: fan(x, y, 22),
    lead: 6,
  })
  cut(ellipse(x, y, 94, 124, 36), {
    colors: paint,
    light: (_, py) => 0.66 - (py - y) / 700,
    unlit: 0.7,
    cut: fan(x, y - 34, 11, [74]),
    lead: 5,
  })
}

/** They keep an eye on whoever goes in. */
const stare = (cut: Cutter, x: number, y: number, apart: number) => {
  for (const way of [-1, 1]) {
    cut(ellipse(x + way * apart, y, 9, 10), {
      colors: ["#ffcf72"],
      light: 1.2,
      unlit: 0.7,
      shines: true,
      lead: 4,
    })
  }
}

const SKIN = ["#f0a884", "#f6b48c"]
const PLUM = ["#7a34c4", "#8a44d0"]
const LACE = ["#e8d8ec", "#f4e4ee"]

/** Great-grandmother, who is all collar and bonnet. */
const grandmother = (cut: Cutter, x: number, y: number) => {
  ancestor(cut, x, y, ["#1a8fb4", "#2a9cc0", "#1680a8"])
  cut(
    [-78, 76, -62, 40, -24, 22, 24, 22, 62, 40, 78, 76, 40, 112, -40, 112].map(
      (value, i) => value + (i % 2 ? y : x),
    ),
    { colors: PLUM, light: 0.62, cut: fan(x, y, 9), isSoft: true },
  )
  cut(ellipse(x, y - 24, 62, 60), {
    colors: LACE,
    light: 0.66,
    cut: fan(x, y - 20, 13),
  })
  cut(ellipse(x, y - 14, 37, 42), { colors: SKIN, light: 0.7 })
  cut(ellipse(x, y + 38, 54, 19), {
    colors: LACE,
    light: 0.7,
    cut: fan(x, y + 20, 15),
  })
  stare(cut, x, y - 16, 15)
  cut(ellipse(x, y + 10, 7, 4), { colors: PLUM, light: 0.3, lead: 3 })
}

/** Great-uncle, who never took off his hat, also not for this. */
const uncle = (cut: Cutter, x: number, y: number) => {
  ancestor(cut, x, y, ["#b0529a", "#c060a4", "#a0488e"])
  cut(
    [-76, 78, -58, 44, -20, 30, 20, 30, 58, 44, 76, 78, 40, 112, -40, 112].map(
      (value, i) => value + (i % 2 ? y : x),
    ),
    {
      colors: ["#1f7a9c", "#2a8aac"],
      light: 0.6,
      cut: fan(x, y, 9),
      isSoft: true,
    },
  )
  cut(ellipse(x, y - 8, 39, 42), { colors: SKIN, light: 0.7 })
  cut(
    [-46, 2, -20, 12, 0, 4, 20, 12, 46, 2, 34, 48, 0, 70, -34, 48].map(
      (value, i) => value + (i % 2 ? y : x),
    ),
    { colors: LACE, light: 0.66, cut: fan(x, y - 40, 20), isSoft: true },
  )
  cut(
    [-36, -38, -42, -104, -14, -98, 10, -108, 42, -98, 36, -38].map(
      (value, i) => value + (i % 2 ? y : x),
    ),
    {
      colors: ["#4a2a9c", "#5434a8"],
      light: 0.6,
      cut: strips(Math.PI / 2, 34),
    },
  )
  cut(ellipse(x, y - 38, 60, 11), { colors: ["#4a2a9c"], light: 0.6 })
  stare(cut, x, y - 14, 16)
}

/** Four candles on a wheel, which somebody lit before anybody came. */
const candles = (cut: Cutter, x: number, y: number) => {
  cut(limb([x, 62, x, y - 58], [4]), { colors: BRASS, light: 0.5, lead: 3 })
  for (const way of [-1, 1])
    cut(limb([x, y - 62, x + way * 66, y - 2], [3.5]), {
      colors: BRASS,
      light: 0.5,
      lead: 3,
    })
  cut(ellipse(x, y - 62, 13), { colors: BRASS, light: 0.7, lead: 4 })
  cut(ellipse(x, y, 82, 18, 32), {
    colors: BRASS,
    light: 0.66,
    cut: fan(x, y, 16),
    lead: 5,
  })
  cut(ellipse(x, y - 3, 58, 8, 28), { colors: STONE, light: 0.3, lead: 4 })
  for (let i = 0; i < 4; i += 1) {
    const at = x + (i - 1.5) * 42
    const foot = y + 10 - Math.abs(i - 1.5) * 5
    cut(box(at - 8, foot - 40, 16, 40), {
      colors: ["#e8d8c0"],
      light: 0.72,
      lead: 4,
    })
    cut(
      [-10, -50, 0, -84, 10, -50, 0, -40].map(
        (value, k) => value + (k % 2 ? foot : at),
      ),
      {
        colors: ["#ffc85a", "#ffd884"],
        light: 1.25,
        unlit: 0.6,
        shines: true,
        isSoft: true,
        lead: 4,
      },
    )
  }
}

/** A pair that waits at the wall for its owner, and the size of that. */
const boots = (cut: Cutter, x: number, size: number, colors: string[]) => {
  for (const by of [0, 34]) {
    cut(
      [0, 0, 2, -58, 26, -62, 28, -24, 52, -14, 54, 0].map(
        (value, i) => value * size + (i % 2 ? 958 : x + by * size),
      ),
      { colors, light: 0.56, cut: strips(Math.PI / 2, 46 * size), lead: 5 },
    )
  }
}

/** A vase as good as any, full of umbrellas. */
const umbrellas = (cut: Cutter, x: number) => {
  for (const [by, top, color] of [
    [-22, 752, "#1c9cb0"],
    [20, 730, "#b04cc8"],
    [0, 772, "#e08c30"],
  ] as const) {
    cut(limb([x + by * 0.4, 880, x + by, top + 40], [5, 14]), {
      colors: [color],
      light: 0.6,
      cut: strips(0.2, 12),
      lead: 4,
    })
    cut(
      limb(
        [
          x + by,
          top + 40,
          x + by,
          top,
          x + by + 11,
          top - 9,
          x + by + 20,
          top + 4,
        ],
        [3.6],
      ),
      { colors: BRASS, light: 0.7, lead: 3 },
    )
  }
  cut(
    [-20, 958, -34, 910, -26, 866, 26, 866, 34, 910, 20, 958].map(
      (value, i) => value + (i % 2 ? 0 : x),
    ),
    {
      colors: ["#3a70d0", "#4a80dc", "#3064c0"],
      light: 0.62,
      cut: strips(Math.PI / 2, 24),
      isSoft: true,
      lead: 5,
    },
  )
}

/** Somebody small lives in the wainscot, and has come to see who it is. */
const mouse = (cut: Cutter, x: number) => {
  cut(arch(x, 958, 74, 84), { colors: WOOD, light: 0.66, lead: 5 })
  cut(arch(x, 958, 54, 70), {
    colors: ["#ffc46a"],
    light: 0.95,
    unlit: 0.55,
    shines: true,
    lead: 4,
  })
  const fur = { colors: ["#54406a"], light: 0.5, lead: 3.4 }
  cut(ellipse(x + 4, 944, 20, 17), fur)
  cut(ellipse(x - 8, 916, 8), fur)
  cut(ellipse(x + 11, 916, 8), fur)
  cut(ellipse(x + 2, 926, 14, 11), fur)
}

/** Where the family comes from, and goes in: the evening behind it, and the dark ahead. */
export const frontHall: Character = {
  hues: {
    wall: ["#3c3670", "#443c78", "#363268", "#4a4080"],
    column: ["#5e5088", "#685890", "#564a80"],
    niche: ["#4a4484", "#524a8c"],
    deep: ["#1e1a48", "#241e50"],
  },
  stone: ["#382c5a", "#423464", "#322852", "#483a6a"],
  window: null,
  // The one over the door is enough.
  windowsAt: [],
  hasNave: false,
  hasRoses: false,
  hasLamps: false,
  shine: { x: DOOR.x, y: 620 },
  sun: { x: -500, y: 300 },
  back(cut) {
    cut(box(60, 60, 1800, 900), {
      colors: ["#4a3f80", "#524688", "#423a78", "#5a4a8a"],
      light: dusk(0.62, 0.3),
      unlit: 0.66,
      cut: bricks(190, 108, 9),
      inner: 2.4,
    })
    // Wood up to the shoulder of whoever comes in, in panels with round heads
    cut(box(60, 776, 1800, 184), {
      colors: WOOD,
      light: dusk(0.5, 0.3),
      unlit: 0.66,
      cut: strips(0, 116),
      inner: 2.6,
      lead: 5,
    })
    for (let x = 972; x < 1560; x += 116) {
      cut(arch(x, 944, 84, 142), {
        colors: ["#6c4a68", "#745070"],
        light: dusk(0.6, 0.36),
        unlit: 0.66,
        cut: strips(Math.PI / 2, 220),
        lead: 4.4,
      })
    }
    // Two ribs hold up the roof, and one sees how high it is.
    for (const x of [900, 1596]) {
      cut(limb([x, 960, x, 300, x + 40, 60], [15, 15, 20]), {
        colors: STONE,
        light: dusk(0.6, 0.3),
        cut: strips(Math.PI / 2, 130),
        lead: 5,
      })
    }
    sidelight(cut, 126)
    sidelight(cut, 754)
    // The great front door, as the family has always known it
    cut(arch(DOOR.x, DOOR.foot, DOOR.wide + 76, 706), {
      colors: STONE,
      light: 0.68,
      cut: fan(DOOR.x, DOOR.spring, 30),
      lead: 7,
    })
    cut(arch(DOOR.x, DOOR.foot, DOOR.wide + 14, 676), {
      colors: BRASS,
      light: 0.5,
      cut: fan(DOOR.x, DOOR.spring, 24),
      lead: 5,
    })
    cut(
      box(DOOR.x - DOOR.wide / 2, DOOR.spring, DOOR.wide, 960 - DOOR.spring),
      {
        colors: ["#ffd684", "#ffc868", "#ffe09c"],
        light: 1,
        unlit: 0.6,
        cut: fan(DOOR.x, 900, 18, [120, 240, 360]),
        shines: true,
        lead: 5,
      },
    )
    // A pane for each lord, dark until the family has beaten him
    for (let i = 0; i < FAN.panes; i += 1) {
      cut(fanPane(i), {
        colors: ["#2c2a64", "#34306c", "#282660"],
        light: 0.4,
        cut: fan(FAN.x, FAN.y, 30, [112]),
        lead: 5,
        inner: 2.2,
      })
    }
    cut(ellipse(FAN.x, FAN.y, 58, 58, 28), {
      colors: ["#ffcf72", "#ffdc90", "#ffc058"],
      light: 0.95,
      unlit: 0.5,
      cut: fan(FAN.x, FAN.y, 10),
      shines: true,
      lead: 5,
    })
    cut(box(DOOR.x - DOOR.wide / 2 - 8, 502, DOOR.wide + 16, 20), {
      colors: BRASS,
      light: 0.6,
      cut: strips(0, 84),
      lead: 5,
    })
    grandmother(cut, 1048, 272)
    uncle(cut, 1442, 272)
    candles(cut, 1245, 226)
    for (const y of RAILS) rail(cut, y)
    mouse(cut, 1088)
    boots(cut, 1180, 1, ["#1c96a8", "#26a4b4"])
    boots(cut, 1284, 0.74, ["#d08030", "#dc8c3c"])
    boots(cut, 1366, 0.5, ["#9a48d0", "#a656da"])
    umbrellas(cut, 1500)
    // What the jar stands on. It is small, and at the wall.
    cut(limb([SHELF.x, SHELF.y + 8, SHELF.x, SHELF.y + 52], [15, 4]), {
      colors: WOOD,
      light: 0.5,
      lead: 4,
    })
    cut(box(SHELF.x - 42, SHELF.y, 84, 13), {
      colors: WOOD,
      light: 0.56,
      lead: 4,
    })
    // And there the castle begins, one arch in the other, each darker.
    const { x, wide, high } = BEYOND
    for (const [by, light, colors] of [
      [0, 0.46, STONE],
      [44, 0.26, ["#3a3270", "#342c66"]],
      [88, 0.13, ["#241e50", "#201a48"]],
    ] as const) {
      cut(arch(x + by * 0.34, 960, wide - by, high - by), {
        colors,
        light,
        cut: fan(x + by * 0.34, 960 - high + wide / 2, 22),
        lead: 6,
      })
    }
  },
}
