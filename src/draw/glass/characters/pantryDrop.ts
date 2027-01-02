import { bricks, fan, strips } from "../cuts"
import { box, ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"

const WOOD = ["#7a5048", "#6c4642", "#86584c"]
const CHEESE = ["#e0b050", "#d4a044", "#e8bc60"]
/** The cheese that all of this was built around. */
const GREAT = { x: 1260, y: 510, far: 134 }

const shelf = (cut: Cutter, x: number, y: number, wide: number) =>
  cut(box(x, y, wide, 20), {
    colors: WOOD,
    light: 0.56,
    cut: strips(0, 90),
    lead: 5,
  })

/** A wheel of cheese on its side, with a slice out of it. */
const wheel = (cut: Cutter, x: number, y: number, far: number) => {
  cut(ellipse(x, y - far, far, far, 28), {
    colors: CHEESE,
    light: 0.56,
    cut: fan(x, y - far, 7),
    lead: 5,
  })
  cut([x, y - far, x + far, y - far * 1.6, x + far * 1.04, y - far * 0.7], {
    colors: ["#3a2c50"],
    light: 0.3,
    lead: 4,
  })
}
const pot = (cut: Cutter, x: number, y: number, color: string) => {
  cut(
    [
      x - 24,
      y,
      x - 30,
      y - 40,
      x - 18,
      y - 62,
      x + 18,
      y - 62,
      x + 30,
      y - 40,
      x + 24,
      y,
    ],
    {
      colors: [color],
      light: 0.52,
      cut: strips(0, 26),
      lead: 5,
    },
  )
  cut(box(x - 21, y - 74, 42, 14), {
    colors: ["#d8c8a0"],
    light: 0.56,
    lead: 4,
  })
}
/** Onions on a string. */
const string = (cut: Cutter, x: number, y: number, count: number) => {
  cut(box(x - 3, y, 6, count * 38), { colors: WOOD, light: 0.5, lead: 3 })
  for (let i = 0; i < count; i += 1) {
    cut(ellipse(x + (i % 2 ? 13 : -13), y + 30 + i * 36, 21, 18, 16), {
      colors: ["#c88a5a", "#b87a50", "#d49a68"],
      light: 0.56,
      cut: strips(0, 12),
      lead: 4,
    })
  }
}

/** A cheese as high as the room, with a window's worth of light in it. */
const greatCheese = (cut: Cutter) => {
  const { x, y, far } = GREAT
  cut(ellipse(x, y, far + 15, far + 15, 44), {
    colors: ["#b0563c", "#bc6244", "#a44c36"],
    light: 0.56,
    cut: fan(x, y, 24),
    lead: 6,
  })
  cut(ellipse(x, y, far, far, 44), {
    colors: ["#ffc848", "#ffd468", "#f8b83c", "#ffdc80"],
    light: 0.94,
    unlit: 0.34,
    shines: true,
    cut: fan(x, y, 9, [far * 0.45]),
    lead: 6,
  })
  for (const [u, v, size] of [
    [-66, -48, 22],
    [28, -84, 15],
    [-36, 58, 26],
    [68, 46, 20],
    [-94, 24, 11],
  ]) {
    cut(ellipse(x + u, y + v, size, size * 0.9, 18), {
      colors: ["#d08c2c", "#c47e28"],
      light: 0.62,
      unlit: 0.44,
      lead: 4,
    })
  }
  // A slice is missing. The cook took that too.
  cut([x, y, x + 160, y - 84, x + 170, y + 6], {
    colors: ["#1c6a78", "#237684"],
    light: 0.42,
    unlit: 0.7,
    lead: 5,
  })
}

/** Tiles, shelves and cheese, on three floors with no stairs between them. */
export const pantryDrop: Character = {
  hues: {
    wall: ["#9a3c5c", "#a84868", "#8c3452"],
    column: ["#a86078", "#98546c"],
    niche: ["#8a3c58", "#964662"],
    deep: ["#40202e", "#4a2636"],
  },
  stone: ["#4a3c50", "#56465c", "#3e3244", "#604e66"],
  window: null,
  windowsAt: [],
  hasNave: false,
  hasRoses: false,
  hasSlabs: false,
  shine: { x: GREAT.x, y: GREAT.y },
  sun: { x: 900, y: -560 },
  back(cut) {
    // Each floor has a color of its own, so that one knows how far one has dropped.
    cut(box(60, 60, 1800, 240), {
      colors: ["#a83e62", "#b64a6e", "#983656"],
      light: 0.42,
      unlit: 0.62,
      cut: strips(0, 92),
      inner: 2.2,
    })
    cut(box(60, 300, 1800, 370), {
      colors: ["#1c7a88", "#248694", "#166e7c", "#2e92a0"],
      light: 0.42,
      unlit: 0.62,
      cut: bricks(92, 92, 1),
      inner: 2,
    })
    cut(box(60, 780, 1800, 190), {
      colors: ["#5a44a0", "#664eac", "#503a92"],
      light: 0.38,
      unlit: 0.62,
      cut: bricks(150, 64, 7),
      inner: 2.2,
    })
    shelf(cut, 130, 470, 420)
    wheel(cut, 200, 470, 46)
    pot(cut, 300, 470, "#d8843c")
    pot(cut, 384, 470, "#9a5cc4")
    pot(cut, 484, 470, "#d8843c")
    string(cut, 90, 312, 5)
    string(cut, 1560, 312, 6)
    string(cut, 1700, 312, 4)
    greatCheese(cut)
    // Barrels in the cellar
    for (const x of [200, 330, 1580, 1712]) {
      cut(ellipse(x, 900, 58, 58, 26), {
        colors: WOOD,
        light: 0.5,
        cut: strips(0, 26),
        lead: 6,
      })
      cut(ellipse(x, 900, 14, 14, 12), {
        colors: CHEESE,
        light: 0.56,
        lead: 4,
      })
    }
  },
}
