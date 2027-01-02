import { fan, strips } from "../cuts"
import { arch, ellipse, flipped, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Picture } from "./picture"

const COPPER = ["#7a3a2c", "#8a4432", "#6c3228"]
const GILT = ["#e0a84c", "#ecba62"]
const ICING = ["#fff2dc", "#f8e6cc"]

/** Where the rim of the dome is, and how far it reaches from there. */
const RIM = -372
const DOME = { wide: 500, high: 330 }
/** What lies on the table is right above this: see `longTable.ts`. */
const TABLE = -128

/** A moth's two wings on one side, as they are beaten into the copper. */
const WINGS = [
  [16, -408, 70, -560, 190, -634, 300, -600, 352, -512, 300, -456, 150, -424],
  [20, -398, 150, -416, 290, -438, 344, -412, 296, -390, 130, -388],
] as const

const wings = (cut: Cutter) => {
  for (const mirrored of [false, true]) {
    const way = (points: readonly number[]) =>
      mirrored ? flipped(points) : points
    for (const wing of WINGS) {
      cut(way(wing), {
        colors: ["#c47a48", "#cc8450"],
        light: 0.7,
        isSoft: true,
        cut: fan(0, -400, 30),
        lead: 5,
      })
    }
    const [x] = way([226, 0])
    cut(ellipse(x, -536, 42, 38), { colors: GILT, light: 0.86, lead: 5 })
    cut(ellipse(x, -536, 18, 17), { colors: ["#6a3428"], light: 0.5, lead: 4 })
  }
  cut(limb([0, -560, 0, -480, 0, -396], [8, 15, 8]), {
    colors: GILT,
    light: 0.7,
    lead: 5,
  })
}

/** What has been kept warm for a hundred years, with the two of them on top. */
const cake = (cut: Cutter) => {
  for (const [half, top, foot] of [
    [150, -196, TABLE],
    [108, -256, -196],
    [66, -310, -256],
  ]) {
    cut([-half, top, 0, top + 8, half, top, half, foot, -half, foot], {
      colors: ICING,
      light: 0.86,
      cut: strips(0, 54),
      lead: 5,
    })
  }
  for (const x of [-15, 15]) {
    cut(arch(x, -310, 20, 36), {
      colors: x < 0 ? ["#7a4a3a"] : ICING,
      light: 0.8,
      lead: 4,
    })
    cut(ellipse(x, -354, 9), { colors: ICING, light: 0.9, lead: 3.6 })
  }
}

/**
 * The dome from over the wedding cake, as large as the hall. It has been lifted, and all
 * the light that was kept under it falls on the table.
 */
export const liftedCloche: Picture = {
  shape: "arch",
  width: 1340,
  height: 800,
  isOnFloor: true,
  draw(cut, outline) {
    cut(outline, {
      colors: ["#6a2e34", "#7a3a36", "#5c2a36", "#8a4638"],
      light: (x, y) =>
        0.42 + 0.3 * Math.exp(-(x * x * 0.3 + (y - RIM) ** 2) / 120000),
      cut: fan(0, RIM, 16, [560]),
      lead: 8,
    })
    // What falls out from under it, wider the lower it gets
    cut([-DOME.wide + 30, RIM, DOME.wide - 30, RIM, 668, 130, -668, 130], {
      colors: ["#ffdca0", "#ffe6b8", "#fbd090"],
      light: (x, y) =>
        0.62 + 0.55 * Math.exp(-(x * x * 0.5 + (y + 300) ** 2) / 70000),
      cut: fan(0, RIM - 420, 62),
      lead: 5,
    })
    cake(cut)
    for (const x of [-7, 7]) {
      cut(limb([x, -800, x, -716], [4]), { colors: GILT, light: 0.7, lead: 4 })
    }
    cut(
      arch(0, RIM, DOME.wide * 2, DOME.wide).map((value, i) =>
        i % 2 ? RIM + ((value - RIM) * DOME.high) / DOME.wide : value,
      ),
      {
        colors: COPPER,
        light: (x, y) =>
          0.5 + 0.34 * Math.exp(-((x - 210) ** 2 + (y + 600) ** 2) / 40000),
        cut: fan(0, RIM, 18, [1]),
        lead: 9,
      },
    )
    wings(cut)
    cut(ellipse(0, RIM, DOME.wide + 26, 46, 40), {
      colors: GILT,
      light: 0.84,
      cut: strips(0, 176),
      lead: 7,
    })
    cut(ellipse(0, -722, 40, 34), {
      colors: GILT,
      light: 0.9,
      cut: fan(0, -722, 6),
      lead: 6,
    })
  },
}
