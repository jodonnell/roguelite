import { fan } from "../cuts"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import {
  at,
  beam,
  cells,
  glow,
  level,
  range,
  slab,
  UNDER_LIP,
  upright,
} from "./tools"

const TILES = ["#5c3e4c", "#664654", "#523746", "#6e4c56"]
/** Tiles that no light has ever fallen on. */
const COOL = ["#5c58b4", "#6864c0", "#524ea8"]
const IRON = ["#246890", "#2c749c", "#1e5c82"]
const BRASS = ["#b88a48", "#c49654"]
const WOOD = ["#7a5c4c", "#866654", "#6e5244"]
const COPPER = ["#d8803c", "#e89048", "#c87034"]
/** Where the light comes from, and the blocks that it falls on. */
const MOUTH = { x: 52.8, y: 7.5 }
const BLOCKS = [7, 16, 25, 34]
const BLOCK_TOP = 13
const FLOOR = 16
const WINDOW = { x: 58, y: 8.4 }

/** The wall is baked dark, but for where a block has always thrown its shade. */
const coolShade = (cut: Cutter, left: number) => {
  // Steep, or it looks like a ramp.
  cut(cells(left, BLOCK_TOP + 0.6, left - 1.7, FLOOR, left, FLOOR), {
    colors: COOL,
    light: 0.42,
    unlit: 0.5,
    lead: 5,
  })
}

/** Somebody once stood in the light, with both hands up. The wall remembers. */
const cook = (cut: Cutter, x: number) => {
  const pale = {
    colors: COOL,
    light: 0.56,
    unlit: 0.86,
    lead: 5,
  }
  const foot = FLOOR
  cut(
    cells(
      x - 0.62,
      foot,
      x - 0.5,
      foot - 1.5,
      x - 1.2,
      foot - 2.5,
      x - 0.95,
      foot - 2.75,
      x - 0.4,
      foot - 2.1,
      x + 0.4,
      foot - 2.1,
      x + 0.95,
      foot - 2.75,
      x + 1.2,
      foot - 2.5,
      x + 0.5,
      foot - 1.5,
      x + 0.62,
      foot,
      x + 0.12,
      foot,
      x,
      foot - 0.8,
      x - 0.12,
      foot,
    ),
    pale,
  )
  cut(ellipse(at(x), at(foot - 2.4), at(0.36)), pale)
  cut(
    cells(
      x - 0.36,
      foot - 2.6,
      x - 0.55,
      foot - 3.2,
      x - 0.2,
      foot - 3.45,
      x + 0.25,
      foot - 3.4,
      x + 0.55,
      foot - 3.15,
      x + 0.36,
      foot - 2.6,
    ),
    { ...pale, isSoft: true },
  )
}

/** Whatever stood there as the door was open: each left a shade that is still cool. */
const shade = (cut: Cutter, x: number, points: readonly number[]) =>
  cut(cells(...points.map((value, i) => (i % 2 ? FLOOR - value : x + value))), {
    colors: COOL,
    light: 0.5,
    unlit: 0.8,
    isSoft: true,
    lead: 5,
  })

/** A cat, which didn't see why it should move. */
const CAT = [
  -0.7, 0, -0.85, 0.7, -0.5, 1.4, -0.25, 1.75, -0.35, 2.35, -0.2, 2.75, 0, 2.42,
  0.25, 2.42, 0.45, 2.75, 0.58, 2.3, 0.5, 1.8, 0.45, 1.1, 0.75, 0.3, 0.72, 0,
]
/** A goose that did. */
const GOOSE = [
  -0.2, 0, -0.1, 0.55, -0.85, 0.75, -1.5, 1.3, -0.8, 1.45, 0.1, 1.4, 0.35, 2.1,
  0.3, 2.75, 0.65, 3, 0.95, 2.75, 1.4, 2.6, 0.95, 2.5, 0.75, 1.6, 0.65, 0.85,
  0.25, 0.55, 0.3, 0,
]

/** The heat goes out from the door in rings, and each is less baked than the last. */
const HEAT = [
  { to: 54, colors: ["#4a3474", "#543c80", "#42306a"], light: 0.44 },
  { to: 37, colors: ["#6a3a7c", "#764288", "#603470"], light: 0.48 },
  { to: 27, colors: ["#8c4274", "#9a4c7c", "#7e3a6c"], light: 0.52 },
  { to: 18.5, colors: ["#b05a58", "#be6660", "#a25054"], light: 0.56 },
  { to: 11.5, colors: ["#dc6c3c", "#e87c44", "#ce6038"], light: 0.6 },
  { to: 5.6, colors: ["#f08438", "#f89444", "#e47630"], light: 0.72 },
]
const heat = (cut: Cutter) => {
  const [x, y] = [at(MOUTH.x), at(MOUTH.y)]
  HEAT.forEach(({ to, colors, light }, i) => {
    const inner = HEAT[i + 1]?.to ?? 0
    cut(ellipse(x, y, at(to), at(to), 72), {
      colors,
      light,
      unlit: 0.62,
      // Each ring is two courses deep, and its joints point at the door.
      cut: fan(x, y, 46 - i * 6, [1, at((to + inner) / 2)]),
      lead: 5,
      inner: 2.6,
    })
  })
}

const pan = (cut: Cutter, x: number, size: number) => {
  beam(cut, [x, 2.1, x, 3.2], 4, { colors: IRON, lead: 3 })
  cut(ellipse(at(x), at(3.2 + size), at(size)), {
    colors: COPPER,
    light: 0.46,
    unlit: 0.62,
    cut: fan(at(x), at(3.2 + size), 7, [at(size * 0.55)]),
    lead: 4.6,
  })
}

/** The oven has a face, as all of them do that are left on for too long. */
const oven = (cut: Cutter) => {
  slab(cut, [52.9, 1 + UNDER_LIP, 64, 12.95], {
    colors: IRON,
    light: glow(WINDOW.x, WINDOW.y, 7, 0.4, 0.72),
    unlit: 0.72,
    cut: (x, y) => Math.floor(x / 176) * 9 + Math.floor((y + 40) / 190),
    lead: 7,
    inner: 3.2,
  })
  for (const y of [2.1, 12.2]) {
    slab(cut, [52.7, y, 64, y + 0.42], {
      // Not of brass: that is for what one stands on.
      colors: IRON,
      light: 0.34,
      unlit: 0.6,
      cut: upright(150),
    })
  }
  const { x, y } = WINDOW
  // Two dampers, half shut
  for (const aside of [-1.7, 1.7]) {
    cut(ellipse(at(x + aside), at(4.7), at(0.86)), {
      colors: BRASS,
      light: 0.52,
      cut: fan(at(x + aside), at(4.7), 9),
      lead: 5,
    })
    cut(ellipse(at(x + aside), at(4.7), at(0.58)), {
      colors: ["#ffb84c"],
      light: 0.86,
      unlit: 0.74,
      shines: true,
      lead: 4,
    })
    cut(
      cells(
        x + aside - 0.62,
        4.75,
        x + aside - 0.5,
        4.1,
        x + aside,
        3.95,
        x + aside + 0.5,
        4.1,
        x + aside + 0.62,
        4.75,
      ),
      { colors: IRON, light: 0.6, unlit: 0.72, lead: 4 },
    )
  }
  // Its window, with teeth of iron
  cut(ellipse(at(x), at(y), at(3.3), at(2.1), 40), {
    colors: BRASS,
    light: 0.54,
    cut: fan(at(x), at(y), 20),
    lead: 6,
  })
  cut(ellipse(at(x), at(y), at(2.8), at(1.62), 40), {
    colors: ["#f0923c", "#ffb04c", "#ffc868"],
    light: 0.92,
    unlit: 0.5,
    shines: true,
    cut: fan(at(x), at(y + 1.2), 11, [at(1)]),
    lead: 5,
  })
  for (const aside of range(-1.8, 1.8, 0.9)) {
    const high = 1.5 * Math.sqrt(1 - (aside / 2.8) ** 2)
    beam(cut, [x + aside, y - high, x + aside, y + high], 6, {
      colors: IRON,
      light: 0.5,
      lead: 4,
    })
  }
}

/** The Oven Is Still On: a long tiled kitchen, baked dark by its own oven. */
export const ovenDoor: Character = {
  hues: {
    wall: TILES,
    column: ["#7a5662", "#84606a"],
    niche: ["#664654", "#704e5a"],
    deep: ["#32202e", "#3a2634"],
  },
  stone: ["#4a3c50", "#524458", "#423548", "#5c4c60"],
  window: null,
  shine: { x: at(WINDOW.x), y: at(WINDOW.y) },
  sun: { x: at(MOUTH.x), y: at(MOUTH.y) },
  hasNave: false,
  keepsWalls: true,
  hasSlabs: false,
  hasRoses: false,
  hasLamps: false,
  back(cut) {
    heat(cut)
    for (const left of BLOCKS) coolShade(cut, left)
    cook(cut, 38.6)
    shade(cut, 21.6, CAT)
    shade(cut, 30.4, GOOSE)
    // Pans on a long rail
    slab(cut, [6, 1.9, 48, 2.14], { colors: IRON, light: 0.4 })
    ;[8, 10.2, 12, 24.6, 26.8, 29.4, 36, 38, 40.6, 42.4].forEach((x, i) =>
      pan(cut, x, 0.5 + ((i * 7) % 4) * 0.13),
    )
    for (const [left, right, row] of [
      [19, 23, 10],
      [28, 31, 10],
    ]) {
      for (const x of [left + 0.3, right - 0.3]) {
        beam(cut, [x, 2, x, row + 0.2], 3.4, {
          colors: BRASS,
          light: 0.42,
          lead: 3.4,
        })
      }
    }
    // The steps up to the door are held by the oven itself.
    beam(cut, [53, 11.8, 49.2, 10.3], 7, { colors: IRON, light: 0.46 })
    for (const x of [43.4, 45.6]) {
      beam(cut, [x, 13.2, x, 16], 6, { colors: WOOD, light: 0.42 })
    }
  },
  front(cut) {
    oven(cut)
    // Chopping blocks, scarred on the side of the oven
    for (const left of BLOCKS) {
      slab(cut, [left + 0.04, BLOCK_TOP + UNDER_LIP, left + 1.96, FLOOR], {
        colors: WOOD,
        light: 0.6,
        unlit: 0.86,
        cut: upright(40),
        lead: 6,
      })
      for (const y of [13.75, 15.3]) {
        slab(cut, [left, y, left + 2, y + 0.26], {
          colors: IRON,
          light: 0.6,
          unlit: 0.8,
          cut: level(200),
          lead: 4,
        })
      }
    }
  },
}
