import { fan, strips } from "@/src/draw/glass/cuts"
import { box, ellipse } from "@/src/draw/glass/shapes"
import { scatter } from "@/src/draw/glass/noise"
import { FAR, type Mood } from "./mood"
import { fillSky, ridge } from "./shapes"

const PAGES = ["#d8c49a", "#c8b488", "#e4d2aa"]
const COVERS = [
  ["#5a3868", "#663f72"],
  ["#37446e", "#404e7a"],
  ["#6e4a3c", "#7a5444"],
  ["#3c5a50", "#456559"],
]
const LAMP = { x: 1500, y: 330 }

/** Books that lie one on the other, higher than any house. */
const PILES = [
  [240, 1100, 380, 7],
  [660, 1120, 330, 4],
  [1060, 1100, 420, 9],
  [1830, 1110, 400, 6],
  [2290, 1100, 360, 10],
] as const
const THICK = 78

/**
 * Where all is written down: ivory, ink and one lamp. What looks like a town out
 * there is what was written before.
 */
export const vellum: Mood = {
  wall: ["#3c3050", "#463858", "#362c4a", "#4e3f5e", "#41344f"],
  column: ["#8a7460", "#967e68", "#7e6a5a", "#a08a70"],
  niche: ["#5c4a6c", "#68546f", "#524264", "#705c78"],
  deep: ["#261e38", "#2d2340"],
  stone: ["#2c2540", "#352c4a", "#282238", "#3e334e"],
  rim: ["#d8c49a", "#c8b488", "#e0cea6"],
  deck: ["#7c6886", "#88728e", "#70607c"],
  prop: ["#57466a", "#624f72", "#4d3f60"],
  trinket: ["#c8a868", "#7a86b8", "#b87a8c", "#8aa890"],
  way: ["#f4e6c0", "#ecdcb0", "#fff0d0"],
  light: 0.3,
  outline: "arch",
  nave: "shelves",
  edge: "corbels",
  furniture: ["shelf", "candles", "table", "clock"],
  weather: "feathers",
  sky(cut) {
    fillSky(
      cut,
      ["#5a4670", "#665078", "#503f68", "#725a80", "#5e4a70"],
      { ...LAMP, glow: 0.62 },
      260,
    )
    // One lamp hangs over all of it, on a chain from the top.
    cut(box(LAMP.x - 5, -20, 10, 230), {
      colors: ["#8a7460"],
      light: 0.6,
      lead: 4,
      cut: strips(Math.PI / 2, 40),
    })
    cut(
      [
        LAMP.x - 40,
        200,
        LAMP.x + 40,
        200,
        LAMP.x + 190,
        330,
        LAMP.x - 190,
        330,
      ],
      {
        colors: ["#3f6e5c", "#4a7c68", "#376252"],
        light: 0.8,
        cut: fan(LAMP.x, 120, 15),
        lead: 6,
      },
    )
    cut(ellipse(LAMP.x, 336, 92, 44, 30), {
      colors: ["#fff4cc", "#ffe8a8"],
      light: 1.05,
      cut: fan(LAMP.x, 320, 9),
    })
    // Leaves that were torn out, and are still falling.
    for (let i = 0; i < 15; i += 1) {
      const x = scatter(i, 4) * FAR.width
      const y = 80 + scatter(i, 9) * 560
      if (Math.abs(x - LAMP.x) < 260) continue
      const lean = (scatter(i, 6) - 0.5) * 46
      cut([x, y, x + 58, y + lean, x + 50, y + 74 + lean, x - 8, y + 74], {
        colors: PAGES,
        light: 0.72,
        lead: 4,
        cut: strips(0.2, 24),
      })
    }
  },
  land(cut) {
    ridge(
      cut,
      [900, 860, 890, 850, 900, 870, 900],
      ["#5a4a70", "#645278"],
      0.5,
      170,
    )
    for (const [x, y, wide, count] of PILES) {
      for (let i = 0; i < count; i += 1) {
        const width = wide * (0.76 + 0.24 * scatter(i, x))
        const left = x - width / 2 + (scatter(i, x + 5) - 0.5) * 60
        const top = y - (i + 1) * THICK
        const colors = COVERS[Math.floor(scatter(i, x + 9) * COVERS.length)]
        cut(box(left, top, width, THICK), { colors, light: 0.6, lead: 6 })
        cut(box(left + 26, top + 14, width - 26, THICK - 28), {
          colors: PAGES,
          light: 0.6,
          lead: 4,
          cut: strips(Math.PI / 2, 17),
          inner: 1.6,
        })
      }
    }
    ridge(
      cut,
      [1090, 1060, 1100, 1050, 1090, 1060, 1090],
      ["#33284a", "#3b2f52"],
      0.5,
    )
  },
}
