import { fan, shards, strips } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import type { Cutter } from "@/src/draw/glass/sheet"
import type { Mood } from "./mood"
import { cloud, fillSky, ridge, tower } from "./shapes"

const SUN = { x: 1540, y: 560 }
const HOUSE = ["#8a6484", "#946c8a", "#7e5c7e"]
const TILE = ["#b08aa4", "#a47e9c", "#bc96a8"]
const SHEETS = [
  ["#f6e6d8", "#eedccc", "#fbeee0"],
  ["#d8c4e0", "#cebad8", "#e2d0e6"],
  ["#c4dcd4", "#b8d2cc", "#d0e4da"],
]

/** A line between two chimneys, with washing on it that nobody will ever fold. */
const line = (
  cut: Cutter,
  from: number,
  to: number,
  y: number,
  sag: number,
  high: number,
) => {
  const at = (part: number) => ({
    x: from + (to - from) * part,
    y: y + Math.sin(part * Math.PI) * sag,
  })
  const count = Math.round((to - from) / 150)
  for (let i = 0; i < count; i += 1) {
    const [a, b] = [at((i + 0.12) / count), at((i + 0.9) / count)]
    const long = high * (0.72 + 0.28 * ((i * 7) % 4) * 0.33)
    // The wind has all of them by the same corner.
    cut(
      [
        a.x,
        a.y,
        b.x,
        b.y,
        b.x + 34,
        b.y + long * 0.55,
        b.x + 22,
        b.y + long,
        (a.x + b.x) / 2 + 30,
        a.y + long * 0.9,
        a.x + 26,
        a.y + long * 1.04,
        a.x + 20,
        a.y + long * 0.5,
      ],
      {
        colors: SHEETS[i % SHEETS.length],
        light: 0.76,
        cut: strips(Math.PI / 2 - 0.2, 46),
        isSoft: true,
        lead: 5,
      },
    )
  }
  const rope = Array.from({ length: 9 }, (_, i) => at(i / 8))
  cut(
    limb(
      rope.flatMap(({ x, y: py }) => [x, py]),
      rope.map(() => 4),
    ),
    { colors: ["#6a5064"], light: 0.6, lead: 3 },
  )
}

/**
 * Washing day is over, and has been for a hundred years. The sun is low, and shines
 * through every sheet between here and the hills.
 */
export const linen: Mood = {
  wall: ["#5e4458", "#6a4c60", "#543c54", "#745468", "#604660"],
  column: ["#a07c90", "#ac8898", "#947088", "#b4909c"],
  niche: ["#86647c", "#927086", "#7c5a76", "#9c788c"],
  deep: ["#443044", "#4c364c"],
  stone: ["#43344a", "#4c3a52", "#3c3046", "#544058"],
  rim: ["#c4a4b0", "#b898a8", "#ccb0b4"],
  deck: ["#8a6c5c", "#967864", "#7c6052"],
  prop: ["#7a5e64", "#866a6c", "#70565e"],
  trinket: ["#d0b8a4", "#a8a0c0", "#94b4ac", "#c8a4ac"],
  way: ["#f0d4b0", "#e8c8a8", "#f4dcbc"],
  light: 0.31,
  outline: "arch",
  nave: "shelves",
  edge: "eaves",
  furniture: ["shelf", "candles", "urn", "clock"],
  weather: "feathers",
  sky(cut) {
    fillSky(
      cut,
      ["#e8b898", "#e0a894", "#d49a9c", "#f0c49c", "#c890a4"],
      { ...SUN, glow: 0.4 },
      240,
    )
    cut(ellipse(SUN.x, SUN.y, 120, 120, 40), {
      colors: ["#fff0c4", "#ffe8b0", "#fff6d8"],
      light: 1,
      cut: fan(SUN.x, SUN.y, 9, [64]),
    })
    for (const [x, y, size] of [
      [420, 330, 150],
      [1010, 480, 120],
      [2160, 300, 170],
    ]) {
      cloud(cut, x, y, size, ["#f4d0b8", "#ecc0b4", "#f8dcc4"], 0.66)
    }
  },
  land(cut) {
    ridge(
      cut,
      [860, 800, 850, 790, 830, 780, 860, 810, 840],
      ["#a87c98", "#b4889c"],
      0.55,
      180,
    )
    for (const [x, width, height, roof] of [
      [180, 150, 470, "hat"],
      [760, 120, 380, "cone"],
      [1300, 150, 520, "hat"],
      [1900, 130, 400, "cone"],
      [2400, 150, 500, "hat"],
    ] as const) {
      tower(cut, {
        x,
        y: 1090,
        width,
        height,
        roof,
        wall: HOUSE,
        tile: TILE,
        lamp: ["#ffe0a0", "#ffd48a"],
        light: 0.6,
      })
    }
    line(cut, 250, 710, 660, 60, 190)
    line(cut, 820, 1230, 740, 50, 170)
    line(cut, 1370, 1850, 700, 66, 180)
    line(cut, 1960, 2330, 680, 46, 190)
    ridge(
      cut,
      [1040, 1000, 1060, 1010, 1050, 990, 1050],
      ["#6e4c68", "#7a5670", "#644662"],
      0.52,
      140,
    )
    // A basket, on the roof where somebody put it down for a moment
    cut([1040, 1030, 1056, 940, 1190, 940, 1206, 1030], {
      colors: ["#c89c6c", "#b88c60"],
      light: 0.62,
      cut: shards(34, 7),
      lead: 5,
    })
  },
}
