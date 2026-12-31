import { bricks, fan } from "@/src/draw/glass/cuts"
import { box, ellipse } from "@/src/draw/glass/shapes"
import { scatter } from "@/src/draw/glass/noise"
import { FAR, type Mood } from "./mood"
import { cloud, fillSky, ridge, star, tower } from "./shapes"

const HOUSE = ["#2c5a68", "#336472", "#27505e"]
const COPPER = ["#5a9c94", "#4c8c8a", "#68a898"]
/** Where the day will be, in an hour or so. */
const DAWN = { x: 820, y: 900 }

/**
 * Out on the roofs, an hour before anybody gets up. There ought to be a moon. There is
 * only the hook that it hung on.
 */
export const tiles: Mood = {
  wall: ["#1f4454", "#254c5c", "#1c3c4e", "#2c5460", "#234858"],
  column: ["#4c8490", "#588e96", "#427886", "#64989a"],
  niche: ["#34687a", "#3c7282", "#2e5e70", "#467a84"],
  deep: ["#16323e", "#1b3a46"],
  stone: ["#1e3340", "#263d4a", "#1a2d3a", "#2f4650"],
  rim: ["#c49a6c", "#b88c60", "#d0a878"],
  deck: ["#6a7a78", "#768480", "#5e6e6e"],
  prop: ["#3e5c66", "#486670", "#36525c"],
  trinket: ["#c8a070", "#6aa0a4", "#a89878", "#7c94b0"],
  way: ["#f0d8a0", "#e8cc94", "#f4e0b0"],
  light: 0.28,
  outline: "round",
  nave: "arcade",
  edge: "eaves",
  furniture: ["barrels", "clock", "statue", "stairs"],
  weather: "gale",
  sky(cut) {
    fillSky(
      cut,
      ["#2c5a7c", "#336688", "#2a4f74", "#3f7290", "#2f6080"],
      { ...DAWN, glow: 0.46 },
      260,
    )
    for (let i = 0; i < 38; i += 1) {
      const x = scatter(i, 4) * FAR.width
      const y = scatter(i, 9) * 620
      cut(star(x, y, 9 + scatter(i, 6) * 16), {
        colors: ["#fff0c0", "#e0f0ff"],
        light: 0.95,
        lead: 3,
      })
    }
    // The hook, on a line that comes down from who knows where
    cut(box(1820, -20, 9, 330), { colors: ["#c49a6c"], light: 0.7, lead: 4 })
    cut(
      [
        1816, 300, 1834, 300, 1838, 344, 1868, 366, 1896, 346, 1898, 322, 1914,
        326, 1912, 360, 1870, 390, 1822, 358,
      ],
      { colors: ["#d8b080", "#c49a6c"], light: 0.78, lead: 4 },
    )
    for (const [x, y, size] of [
      [560, 760, 190],
      [1210, 800, 210],
      [2230, 700, 180],
    ]) {
      cloud(cut, x, y, size, ["#5a8c9c", "#68989f", "#80a8a0"], 0.6)
    }
  },
  land(cut) {
    ridge(
      cut,
      [900, 860, 910, 850, 900, 870, 910],
      ["#3c7080", "#447a86"],
      0.55,
      170,
    )
    // Roofs as far as one can see, and a chimney pot here and there
    for (const [x, y, width, high] of [
      [260, 1060, 620, 250],
      [860, 1080, 560, 190],
      [1460, 1070, 660, 280],
      [2120, 1080, 620, 220],
    ]) {
      cut(
        [
          x - width / 2,
          y,
          x - width * 0.2,
          y - high,
          x + width * 0.2,
          y - high,
          x + width / 2,
          y,
        ],
        { colors: COPPER, light: 0.56, cut: bricks(74, 44, 5), lead: 6 },
      )
      const at = x + width * 0.12
      cut(box(at, y - high - 90, 54, 100), {
        colors: HOUSE,
        light: 0.55,
        cut: bricks(54, 34),
        lead: 5,
      })
      cut(ellipse(at + 27, y - high - 96, 36, 14, 18), {
        colors: ["#c49a6c"],
        light: 0.7,
        cut: fan(at + 27, y - high - 96, 4),
        lead: 4,
      })
    }
    for (const [x, width, height, roof] of [
      [560, 90, 420, "onion"],
      [1150, 110, 500, "hat"],
      [1840, 84, 390, "onion"],
    ] as const) {
      tower(cut, {
        x,
        y: 1080,
        width,
        height,
        roof,
        wall: HOUSE,
        tile: COPPER,
        lamp: ["#ffd88a", "#ffe6ac"],
        light: 0.56,
      })
    }
    ridge(
      cut,
      [1070, 1050, 1080, 1040, 1070, 1050, 1080],
      ["#21404e", "#284a58"],
      0.5,
    )
  },
}
