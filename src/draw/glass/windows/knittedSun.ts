import { bricks, fan, strips } from "../cuts"
import { ellipse, limb } from "../shapes"
import type { Picture } from "./picture"

const SUN = { x: 0, y: -420, size: 196 }
const YARN = { colors: ["#ffb23a", "#ffc85a", "#f59a2e"], lead: 4.4 }
const STITCH = 44

/** The sun, still on the needles. */
export const knittedSun: Picture = {
  shape: "rose",
  width: 750,
  height: 750,
  draw(cut, outline) {
    cut(outline, {
      colors: ["#f0927a", "#f4b07c", "#e07a92", "#f7c890", "#c86a9e"],
      light: (x, y) =>
        0.52 + 0.3 * Math.exp(-(x * x + (y - SUN.y) ** 2) / 70000),
      cut: fan(SUN.x, SUN.y, 16, [220, 320]),
      lead: 8,
    })
    // Clouds of loose wool below
    for (const [x, y, size, tint] of [
      [-270, -190, 92, 0],
      [250, -180, 96, 1],
      [-130, -128, 98, 1],
      [120, -118, 104, 0],
      [0, -58, 120, 1],
      [-240, -70, 90, 0],
      [240, -66, 90, 1],
    ]) {
      cut(ellipse(x, y, size * 1.2, size * 0.8), {
        colors: tint ? ["#7a6ac0", "#8a78cc"] : ["#5a86c4", "#6a98cc"],
        light: 0.62,
        cut: fan(x, y + 10, 5, [size * 0.4]),
      })
    }
    // Rows of stitches: each leans the other way than the one beside it.
    cut(ellipse(SUN.x, SUN.y, SUN.size, SUN.size, 48), {
      colors: ["#ffd24a", "#ffbe3a", "#ffe07a", "#ffa93a"],
      light: 1.02,
      cut: (x, y) => {
        const column = Math.floor(x / STITCH)
        const part = x / STITCH - column
        const lean = column & 1 ? part : 1 - part
        return (column + 60) * 100 + Math.floor((y + lean * 34) / 38) + 50
      },
      inner: 3,
      lead: 6,
    })
    const needle = {
      colors: ["#e6f0f4", "#c4dce8"],
      light: 0.92,
      cut: strips(0.4, 96),
    }
    cut(limb([-330, -640, 0, -560, 250, -496], [9, 9, 3]), needle)
    cut(limb([330, -650, 40, -566, -236, -486], [9, 9, 3]), needle)
    for (const x of [-318, 318]) {
      cut(ellipse(x, -640, 21, 21, 16), { colors: ["#d8486a"], light: 0.95 })
    }
    // The loops on the needles
    for (let i = -3; i <= 3; i += 1) {
      const x = i * 42
      cut(ellipse(x, -556 + Math.abs(i) * 9, 15, 27, 14), {
        ...YARN,
        light: 1.02,
      })
    }
    // The thread down to its ball
    cut(
      limb(
        [178, -380, 236, -320, 190, -250, 90, -240, 60, -190, 116, -140],
        [7, 7, 7, 7, 7, 7],
      ),
      { ...YARN, light: 1, isSoft: true, cut: bricks(60, 46) },
    )
    cut(ellipse(150, -112, 78, 72), {
      colors: ["#ffb23a", "#f59a2e", "#ffcf66"],
      light: 0.98,
      cut: (x, y) =>
        x - 150 + (y + 112) > 0
          ? strips(0.9, 22)(x, y)
          : strips(-0.7, 22)(x, y) + 500,
      inner: 2.6,
    })
  },
}
