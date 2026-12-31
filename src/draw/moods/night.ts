import { fan } from "@/src/draw/glass/cuts"
import { scatter } from "@/src/draw/glass/noise"
import { ellipse } from "@/src/draw/glass/shapes"
import { FAR, type Mood } from "./mood"
import { cloud, fillSky, ridge, star, tower, viaduct } from "./shapes"

const MOON = { x: 1610, y: 330 }
const SNOW = ["#5a6cc0", "#6f7ed0", "#4c5cb0", "#8a90dc"]
const HOUSE = ["#343c86", "#2c3478", "#40468e"]
const TILE = ["#5a4aa8", "#4c3f98", "#6a58b4"]
const LAMP = ["#ffcf6a", "#ffb84a"]

/** A winter night with a moon that is much too near. Ink and violet. */
export const night: Mood = {
  wall: ["#232a6a", "#2c2f78", "#34307a", "#1f3a72", "#3c2f74"],
  column: ["#4a4f9a", "#5a55a6", "#46609c", "#6a5aa8"],
  niche: ["#2f5f9a", "#3a4fa0", "#2f7a9a", "#4a4aa8"],
  deep: ["#1f2560", "#262a6c"],
  stone: ["#282355", "#312662", "#232c59", "#392a5e"],
  rim: ["#7a6cc0", "#6a72c4", "#8a6cb8"],
  deck: ["#2f6fa8", "#3a82b4", "#2a5f9c"],
  prop: ["#3c4490", "#46489a", "#343c82"],
  trinket: ["#4a7ab8", "#7a62b8", "#3f8aa8", "#8a78c0"],
  way: ["#4a9ab8", "#57a8b0", "#4a86bc"],
  light: 0.27,
  outline: "lancet",
  nave: "arcade",
  edge: "corbels",
  furniture: ["statue", "candles", "shelf", "clock"],
  weather: "snow",
  sky(cut) {
    fillSky(
      cut,
      ["#27408e", "#303a92", "#2a4c9c", "#3a3f98", "#24529a"],
      { ...MOON, glow: 0.5 },
      250,
    )
    for (let i = 0; i < 46; i += 1) {
      const x = scatter(i, 3) * FAR.width
      const y = scatter(i, 5) * 760
      if (Math.hypot(x - MOON.x, y - MOON.y) < 300) continue
      cut(star(x, y, 9 + scatter(i, 8) * 17), {
        colors: ["#fff0c0", "#d8e4ff"],
        light: 0.95,
        lead: 3,
      })
    }
    // It has rings, like a cup that was put down on it.
    cut(ellipse(MOON.x, MOON.y, 216, 216, 48), {
      colors: ["#6f88d0", "#7f90d8", "#667cc8"],
      light: 0.72,
      cut: fan(MOON.x, MOON.y, 20),
    })
    cut(ellipse(MOON.x, MOON.y, 166, 166, 44), {
      colors: ["#f4ecd0", "#ffe9b8", "#e4e4e0"],
      light: 1.02,
      cut: fan(MOON.x + 50, MOON.y + 40, 11, [64, 128]),
    })
    cloud(cut, 1210, 500, 170, ["#4c5cac", "#5a66b4"], 0.6)
    cloud(cut, 2260, 420, 130, ["#4c5cac", "#5a66b4"], 0.6)
    cloud(cut, 420, 330, 150, ["#46569f", "#5260ac"], 0.55)
  },
  land(cut) {
    ridge(
      cut,
      [820, 700, 800, 640, 770, 690, 830, 720, 800],
      ["#3a4a9c", "#4454a6"],
      0.55,
      170,
    )
    viaduct(cut, 520, 1130, 742, 1010, HOUSE, 0.5)
    for (const [x, width, height, roof] of [
      [300, 78, 300, "hat"],
      [520, 104, 430, "cone"],
      [690, 64, 260, "onion"],
      [1130, 120, 540, "hat"],
      [1262, 74, 330, "cone"],
      [1960, 92, 400, "onion"],
      [2090, 66, 280, "hat"],
      [2380, 100, 460, "cone"],
    ] as const) {
      tower(cut, {
        x,
        y: 1010,
        width,
        height,
        roof,
        wall: HOUSE,
        tile: TILE,
        lamp: LAMP,
        light: 0.58,
      })
    }
    ridge(cut, [930, 870, 930, 860, 960, 880, 910, 850, 930, 900], SNOW, 0.62)
    ridge(
      cut,
      [1060, 1010, 1070, 1030, 1000, 1070, 1020],
      ["#4452a4", "#3c4898"],
      0.5,
    )
  },
}
