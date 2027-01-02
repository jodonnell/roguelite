import { fan, strips } from "../cuts"
import { ellipse, limb, starOf } from "../shapes"
import type { Picture } from "./picture"

/** Where the moon has sunk to, and how large it is, from the middle of the sill. */
export const SUNKEN = { x: 250, y: -160, size: 214 }
/** What it is behind. */
export const HORIZON = -204

/** What the moon still lights, from the middle of the window. */
export const MOONSHINE = [
  { x: SUNKEN.x, y: 90 },
  { x: SUNKEN.x - 90, y: 120 },
  { x: SUNKEN.x + 90, y: 120 },
]

/** The line goes over these, high above either pan of the scales. */
const WHEELS = [-250, 250].map((x) => ({ x, y: -618, size: 64 }))

const STARS = [
  [-520, -330, 18],
  [-96, -520, 22],
  [-400, -520, 15],
  [500, -470, 20],
  [20, -716, 17],
] as const

/** Roofs behind roofs, level only where the moon is. */
const FAR_ROOFS = [
  -660,
  -170,
  -560,
  -262,
  -460,
  -176,
  -350,
  -300,
  -236,
  -190,
  -120,
  -262,
  -10,
  -206,
  20,
  HORIZON,
  480,
  HORIZON,
  560,
  -262,
  660,
  -180,
  660,
  130,
  -660,
  130,
]
const NEAR_ROOFS = [
  -660, -60, -500, -168, -340, -66, -190, -150, -30, -60, 130, -128, 290, -56,
  450, -140, 660, -40, 660, 130, -660, 130,
]

/**
 * How the moon goes up and down: it hangs on a line over two wheels. At the other end
 * of that there is an empty hook, and so it has sunk down behind the roofs.
 */
export const moonLine: Picture = {
  shape: "arch",
  width: 1300,
  height: 800,
  isOnFloor: true,
  draw(cut, outline) {
    cut(outline, {
      colors: ["#2c8652", "#257648", "#33925a", "#2a7e58"],
      // It is the sky of its whole hall, also before the lord has lost anything
      unlit: 0.5,
      light: (x, y) =>
        0.36 +
        0.56 * Math.exp(-((x - SUNKEN.x) ** 2 + (y - SUNKEN.y) ** 2) / 90000),
      cut: fan(SUNKEN.x, SUNKEN.y, 13, [330, 490, 680]),
      lead: 8,
    })
    for (const [x, y, size] of STARS) {
      cut(starOf(x, y, size, size * 0.42, 4), {
        colors: ["#ffe9a0"],
        light: 1.1,
        lead: 4,
      })
    }
    const line = { colors: ["#e8c890"], light: 0.95, lead: 3.4 }
    const [left, right] = WHEELS
    cut(limb([left.x, -682, 0, -616, right.x, -682], [3.6]), line)
    cut(
      limb([right.x + 62, -618, right.x + 30, -520, SUNKEN.x, -366], [3.6]),
      line,
    )
    cut(limb([left.x - 62, -618, left.x - 62, -400], [3.6]), line)
    // The hook that nobody hangs on.
    const hook = [0, 0, 4, 34, 32, 56, 26, 94, -10, 104, -30, 74]
    cut(
      limb(
        hook.map((value, i) => value + (i % 2 ? -404 : left.x - 62)),
        [8, 11, 13, 13, 11, 4],
      ),
      { colors: ["#e8a838"], light: 1, lead: 5 },
    )
    for (const { x, y, size } of WHEELS) {
      cut(ellipse(x, y, size), {
        colors: ["#c8842e", "#e0a23a"],
        light: 0.86,
        cut: fan(x, y, 8, [18]),
        lead: 6,
      })
    }
    // It is asleep, as there is nothing else to do down there.
    const { x, y, size } = SUNKEN
    cut(ellipse(x, y, size, size, 52), {
      colors: ["#ffeaa8", "#ffdc80", "#fff4cc"],
      light: 1.1,
      cut: fan(x - 50, y + 290, 22, [270, 400]),
      lead: 8,
    })
    for (const aside of [-74, 74]) {
      cut(
        limb(
          [x + aside - 36, y - 112, x + aside, y - 90, x + aside + 36, y - 112],
          [4, 9, 4],
        ),
        { colors: ["#8a5a8a"], light: 0.5, lead: 3 },
      )
    }
    cut(FAR_ROOFS, {
      colors: ["#1f5f44", "#24684a", "#1b563e"],
      light: 0.5,
      cut: strips(0.9, 116),
      lead: 7,
    })
    cut(NEAR_ROOFS, {
      colors: ["#174a38", "#1c523e", "#134232"],
      light: 0.5,
      cut: strips(0, 148),
      lead: 7,
    })
    for (const [u, v] of [
      [-500, -84],
      [-190, -70],
      [450, -62],
    ]) {
      cut([u - 15, v, u - 15, v - 34, u + 15, v - 34, u + 15, v], {
        colors: ["#ffc85a"],
        light: 1.1,
        lead: 4,
      })
    }
  },
}
