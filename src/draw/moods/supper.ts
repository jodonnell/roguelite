import { fan, strips } from "@/src/draw/glass/cuts"
import { box, ellipse, limb } from "@/src/draw/glass/shapes"
import type { Mood } from "./mood"
import { cloud, fillSky, ridge, tower } from "./shapes"

const SUN = { x: 900, y: 720 }
const HOUSE = ["#6a4634", "#5c3c34", "#7a5038"]
const TILE = ["#8a5a34", "#9a6a3a", "#7a4c34"]
const SMOKE = ["#c89068", "#b87c60", "#d8a478"]

/**
 * It is always just before supper here. The sun sits on the roofs like an egg in
 * its cup, and each chimney smokes. Copper and brown.
 */
export const supper: Mood = {
  wall: ["#553226", "#613a28", "#4a2c2c", "#6a432c", "#573630"],
  column: ["#87583a", "#946642", "#7a4e3c", "#8a5e46"],
  niche: ["#7a4a2e", "#8a5832", "#6c4236", "#94643a"],
  deep: ["#3a221e", "#442a22"],
  stone: ["#3c2824", "#46302a", "#35241f", "#4e3528"],
  rim: ["#b08058", "#a07450", "#bc8c60"],
  deck: ["#8a5a30", "#9a683a", "#7a4c2c"],
  prop: ["#6e4830", "#7c5436", "#60402e"],
  trinket: ["#a87848", "#7a8a6a", "#b89060", "#5c7f7c"],
  way: ["#c8955a", "#b8844e", "#d0a068"],
  light: 0.28,
  outline: "arch",
  nave: "roundels",
  edge: "bricks",
  furniture: ["table", "barrels", "urn", "shelf"],
  weather: "embers",
  sky(cut) {
    fillSky(
      cut,
      ["#d88a4c", "#e09a58", "#c87848", "#e8aa68", "#b86c50"],
      { ...SUN, glow: 0.42 },
      260,
    )
    cut(ellipse(SUN.x, SUN.y, 210, 210, 48), {
      colors: ["#ffdc8a", "#ffe8a8", "#ffcc6a"],
      light: 1.05,
      cut: fan(SUN.x, SUN.y + 330, 16, [330, 430]),
    })
    for (const [x, y, size] of [
      [380, 260, 190],
      [1360, 180, 160],
      [1900, 390, 210],
      [2380, 200, 140],
    ]) {
      cloud(cut, x, y, size, ["#a86450", "#b87258", "#9a5c54"], 0.62)
    }
  },
  land(cut) {
    ridge(
      cut,
      [860, 800, 850, 780, 830, 800, 870, 810],
      ["#8a5a48", "#7c5044"],
      0.6,
      170,
    )
    for (const [x, width, height, roof] of [
      [210, 130, 270, "crown"],
      [470, 90, 360, "cone"],
      [1240, 150, 300, "crown"],
      [1450, 100, 440, "hat"],
      [1760, 130, 250, "cone"],
      [2130, 110, 390, "crown"],
      [2360, 150, 300, "hat"],
    ] as const) {
      tower(cut, {
        x,
        y: 1030,
        width,
        height,
        roof,
        wall: HOUSE,
        tile: TILE,
        lamp: ["#ffd88a", "#ffc868"],
        light: 0.6,
      })
    }
    // Chimneys, as crooked as the cook
    for (const [x, high, lean] of [
      [340, 250, 26],
      [700, 330, -34],
      [1080, 240, 20],
      [1600, 310, -24],
      [1950, 260, 34],
      [2260, 220, -20],
    ]) {
      const top = 1010 - high
      cut(limb([x, 1030, x + lean, 1010 - high * 0.5, x, top], [34, 27, 25]), {
        colors: HOUSE,
        light: 0.58,
        cut: strips(Math.PI / 2, 52),
      })
      cut(box(x - 38, top - 22, 76, 28), { colors: TILE, light: 0.75, lead: 4 })
      for (const [right, up, reach] of [
        [14, 66, 30],
        [44, 128, 42],
        [22, 206, 54],
      ]) {
        cut(ellipse(x + right, top - up, reach, reach * 0.8), {
          colors: SMOKE,
          light: 0.62,
          cut: fan(x + right, top - up, 5, [reach * 0.4]),
          inner: 2.2,
          lead: 4.5,
        })
      }
    }
    ridge(
      cut,
      [980, 940, 990, 930, 980, 960, 1000, 940],
      ["#6a4236", "#5c3a34", "#744a38"],
      0.55,
    )
  },
}
