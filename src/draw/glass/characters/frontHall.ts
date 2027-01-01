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
      light: dusk(0.62, 0.22),
      unlit: 0.66,
      cut: bricks(190, 108, 9),
      inner: 2.4,
    })
    // Wood up to the shoulder of whoever comes in
    cut(box(60, 776, 1800, 184), {
      colors: WOOD,
      light: dusk(0.5, 0.22),
      unlit: 0.66,
      cut: strips(0, 92),
      inner: 2.6,
      lead: 5,
    })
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
    for (const y of RAILS) rail(cut, y)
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
