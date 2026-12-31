import { bricks, fan, strips } from "../cuts"
import { arch, box, ellipse, limb } from "../shapes"
import type { Character } from "./character"

const CLAY = ["#8a5470", "#7c4a6a", "#96607a", "#824e74"]
const HOLE = ["#2c2354", "#33285e"]
const SILL = ["#c08a78", "#b07c70"]
const WOOD = ["#7a5468", "#6c4a62", "#866074"]
const PAPER = ["#d8cdb8", "#c8bcae"]
const SKY = ["#a8dcf0", "#c8ecf6", "#8fcbe8", "#dff4f4"]
const MIDDLE = 960

/** Rows of nests in the round wall: where they stand, and how far they go to the sides. */
const ROWS = [
  { y: 300, most: 330 },
  { y: 420, most: 450 },
  { y: 540, most: 570 },
  { y: 660, most: 690 },
  { y: 780, most: 690 },
]

/** A tower for birds of paper, with an open lantern on top of it. */
export const paperVault: Character = {
  hues: {
    wall: CLAY,
    column: ["#a06a80", "#b07a88"],
    niche: HOLE,
    deep: ["#5a3a68", "#644072"],
  },
  stone: ["#5a3458", "#663c60", "#50305a", "#6e4264"],
  window: null,
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  shine: { x: MIDDLE, y: 120 },
  sun: { x: MIDDLE, y: -420 },
  back(cut) {
    cut(box(180, 60, 1560, 900), {
      colors: CLAY,
      light: 0.44,
      unlit: 0.6,
      cut: bricks(132, 60, 4),
      inner: 2,
    })
    // The lantern in the roof: a wheel of sky
    cut(ellipse(MIDDLE, 128, 232, 92, 40), {
      colors: SILL,
      light: 0.6,
      cut: fan(MIDDLE, 128, 22),
      lead: 7,
    })
    cut(ellipse(MIDDLE, 128, 204, 72, 40), {
      colors: SKY,
      light: 0.95,
      unlit: 0.45,
      cut: fan(MIDDLE, 128, 12, [70, 140]),
      shines: true,
      lead: 6,
    })
    ROWS.forEach(({ y, most }, row) => {
      for (const side of [-1, 1]) {
        for (let out = 90; out <= most; out += 120) {
          // The wall is round, so that nests far out are seen from their side.
          const wide = 78 * Math.cos((out / 860) * 1.15)
          const x = MIDDLE + side * out
          cut(arch(x, y, wide + 22, 108), {
            colors: SILL,
            light: 0.5,
            cut: fan(x, y - 60, 9),
            lead: 4,
          })
          cut(arch(x, y, wide, 92), {
            colors: HOLE,
            light: 0.42,
            cut: fan(x, y, 3),
            lead: 4,
          })
          cut(box(x - wide / 2 - 16, y - 2, wide + 32, 13), {
            colors: SILL,
            light: 0.62,
            lead: 4,
          })
          // Letters that haven't folded themselves yet
          if ((row * 5 + out / 30 + (side > 0 ? 2 : 0)) % 4 < 1.5) {
            for (const [dx, lean] of [
              [-14, -5],
              [4, 6],
            ]) {
              const left = x + dx
              cut(
                [
                  left,
                  y - 4,
                  left + lean,
                  y - 40,
                  left + 20 + lean,
                  y - 44,
                  left + 20,
                  y - 4,
                ],
                { colors: PAPER, light: 0.58, lead: 3 },
              )
            }
          }
        }
      }
    })
  },
  front(cut) {
    const wood = { colors: WOOD, light: 0.62, unlit: 0.7 }
    // The beam that holds the pole
    cut(box(600, 148, 720, 26), { ...wood, cut: strips(0, 90) })
    // The loft with the chest hangs on ropes, and leans on the wall.
    cut(box(360, 382, 300, 14), { ...wood, cut: strips(0, 75) })
    cut(limb([350, 480, 600, 392], [10, 10]), {
      ...wood,
      cut: strips(0.35, 70),
    })
    cut(limb([638, 178, 638, 366], [4, 4]), {
      colors: ["#c8a070"],
      light: 0.6,
      cut: strips(1.5, 46),
      lead: 3,
    })
    // Boards for whoever cleans the nests
    for (const [from, wide, wall] of [
      [240, 240, 1],
      [1380, 240, -1],
      [1560, 120, -1],
    ]) {
      const y = from === 1380 ? 600 : 660
      cut(box(from, y + 20, wide, 12), { ...wood, cut: strips(0, 60) })
      const foot = wall > 0 ? from : 1680
      const tip = wall > 0 ? from + wide - 30 : from + 30
      cut(limb([foot, y + 108, tip, y + 34], [9, 9]), {
        ...wood,
        cut: strips(0.4, 64),
      })
    }
  },
}
