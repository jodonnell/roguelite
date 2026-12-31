import { bricks, fan, shards, strips } from "../cuts"
import { box, ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"

const WOOD = ["#7a5048", "#6c4642", "#86584c"]
const CHEESE = ["#e0b050", "#d4a044", "#e8bc60"]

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

/** Tiles, shelves and cheese, on three floors with no stairs between them. */
export const pantryDrop: Character = {
  hues: {
    wall: ["#5a3f7a", "#634784", "#523a72", "#6c4e8c"],
    column: ["#7a5a90", "#6e5086"],
    niche: ["#6a4c8c", "#745694"],
    deep: ["#3c2c60", "#443468"],
  },
  stone: ["#3a3466", "#443c72", "#342e5e", "#4c447a"],
  window: null,
  hasNave: false,
  hasRoses: false,
  hasSlabs: false,
  shine: { x: 660, y: 480 },
  sun: { x: 300, y: -560 },
  back(cut) {
    cut(box(60, 60, 1800, 240), {
      colors: ["#4a3a74", "#52417c", "#443570"],
      light: 0.42,
      unlit: 0.62,
      cut: shards(110, 5),
      inner: 2.2,
    })
    cut(box(60, 300, 1800, 370), {
      colors: ["#4f5a94", "#465088", "#58649e", "#4a558e"],
      light: 0.42,
      unlit: 0.62,
      cut: bricks(62, 62, 1),
      inner: 2,
    })
    cut(box(60, 780, 1800, 190), {
      colors: ["#3a3a70", "#424278", "#343468"],
      light: 0.38,
      unlit: 0.62,
      cut: bricks(120, 64, 7),
      inner: 2.2,
    })
    // A window onto the evening, with a pie that was put there to cool
    cut(box(570, 372, 190, 170), {
      colors: WOOD,
      light: 0.56,
      cut: strips(0, 48),
      lead: 6,
    })
    cut(box(586, 388, 158, 138), {
      colors: ["#f0a868", "#f4bc78", "#e89868", "#ffd090"],
      light: 0.8,
      unlit: 0.4,
      cut: fan(665, 540, 11),
      shines: true,
      lead: 5,
    })
    cut([612, 526, 626, 494, 704, 494, 718, 526], {
      colors: ["#a86c3c", "#b87844"],
      light: 0.56,
      cut: strips(0, 22),
      lead: 5,
    })
    shelf(cut, 130, 470, 370)
    wheel(cut, 200, 470, 46)
    pot(cut, 296, 470, "#4f8f9a")
    pot(cut, 368, 470, "#8a6ab4")
    wheel(cut, 450, 470, 34)
    string(cut, 90, 312, 5)
    shelf(cut, 1500, 460, 300)
    pot(cut, 1550, 460, "#a8784c")
    wheel(cut, 1640, 460, 42)
    pot(cut, 1740, 460, "#4f8f9a")
    string(cut, 1450, 312, 6)
    // A ham, for later
    cut(limb([960, 306, 960, 346], [3]), { colors: WOOD, light: 0.5, lead: 3 })
    cut(
      [940, 350, 980, 350, 1004, 420, 996, 480, 960, 502, 924, 480, 916, 420],
      {
        colors: ["#b86a78", "#a85e70", "#c4788a"],
        light: 0.52,
        isSoft: true,
        cut: shards(48, 6),
        lead: 5,
      },
    )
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
