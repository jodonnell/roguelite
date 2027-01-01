import { fan, strips } from "@/src/draw/glass/cuts"
import { box, ellipse, lancet } from "@/src/draw/glass/shapes"
import type { Plate } from "./plate"
import { cutFrame, cutWall, PANEL_GLASS, within } from "./wall"

/** The three windows, by the middle of their sills. */
export const HEIR_WINDOWS = [380, 960, 1540].map((x) => ({ x, y: 992 }))
const WIDTH = 500
const HEIGHT = 838
export const HEIR_WINDOW = { width: WIDTH, height: HEIGHT }
/** How far the hero stands above the sill. */
export const HEIR_STANDS = 486

/** A sky for each of them, from the outside to the middle. */
const SKIES = [
  [
    ["#2a6a9e", "#2f7fa4", "#2a5a98"],
    ["#3aa0b0", "#48b0b4", "#3a8ab4"],
    ["#8ad8c8", "#a4e4d0"],
  ],
  [
    ["#6a3f94", "#7a4a9e", "#5a3f98"],
    ["#b0508e", "#c05c92", "#9a4a98"],
    ["#f0a0a4", "#f8b4a8"],
  ],
  [
    ["#3f5a94", "#4a6a8e", "#3a4f90"],
    ["#c4843a", "#d4944a", "#b0743e"],
    ["#ffd88a", "#ffe4a0"],
  ],
]

/** Three windows that wait for somebody to stand in them. */
export const heirsPlate: Plate = {
  sun: { x: 960, y: -700 },
  draw(on) {
    cutWall(on)
    HEIR_WINDOWS.forEach(({ x, y }, i) => {
      const outline = lancet(x, y, WIDTH, HEIGHT)
      cutFrame(on, `frame ${i}`, lancet(x, y + 28, WIDTH + 56, HEIGHT + 72))
      const inside = within(on, outline)
      const sky = inside(`sky ${i}`)
      const ground = y - HEIR_STANDS
      const middle = ground - 130
      const [far, near, halo] = SKIES[i]
      const air = { unlit: 0.3, lead: 5, inner: 2.8, shines: true }
      sky(outline, {
        ...air,
        colors: far,
        light: 0.6,
        cut: fan(x, middle, 9, [1, 300, 420]),
      })
      sky(ellipse(x, middle, 196, 196, 48), {
        ...air,
        colors: near,
        light: 0.72,
        cut: fan(x, middle, 14),
      })
      sky(ellipse(x, middle, 128, 128, 40), {
        ...air,
        colors: halo,
        light: 0.92,
        cut: fan(x, middle, 10, [46]),
      })
      inside(`panel ${i}`)(
        box(x - WIDTH / 2, ground, WIDTH, HEIR_STANDS),
        PANEL_GLASS,
      )
      inside(`frame ${i}`)(box(x - WIDTH / 2, ground, WIDTH, 17), {
        colors: ["#ffd564", "#ffc23e", "#ffe08a", "#f5ae32"],
        light: 1.02,
        unlit: 0.5,
        cut: strips(0, 71),
        lead: 5,
        inner: 3,
      })
    })
  },
}
