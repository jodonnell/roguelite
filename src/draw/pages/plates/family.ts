import { fan, strips } from "@/src/draw/glass/cuts"
import { arch, box, ellipse, lancet } from "@/src/draw/glass/shapes"
import type { Plate } from "./plate"
import { cutFrame, cutPanel, cutWall, PANEL_GLASS, within } from "./wall"

/** The window of the one who has just come back, or hasn't. */
export const LAST_WINDOW = { x: 362, y: 992 }
/** How far it stands above the sill. */
export const LAST_STANDS = 330

/** The panes of the family, side by side in rows. */
const COLUMNS = 8
const ROWS = 3
export const FAMILY_PANES = COLUMNS * ROWS
export const FAMILY_ROW = COLUMNS
const CELL = { width: 141, height: 203 }
const FIRST = { x: 768, y: 322 }
const PANE = { width: 120, height: 158 }

/** Below them, in the same frame, is what the family can look forward to. */
export const OUTLOOK = { x: 1262, y: 888 }
const LEDGE = 778

/** The middle of a pane's sill. */
export const placeOfPane = (pane: number) => ({
  x: FIRST.x + (pane % COLUMNS) * CELL.width,
  y: FIRST.y + Math.floor(pane / COLUMNS) * CELL.height,
})

const HUES = [
  ["#3f8ac0", "#4a9ac8", "#357ab4"],
  ["#8a58b4", "#9a68c0", "#7a4aa6"],
  ["#2fa08e", "#3fb09a", "#28907e"],
  ["#c0587e", "#cc6a8a", "#b04a74"],
  ["#c08a3a", "#cc9a4a", "#b07c30"],
]

/** The family's window, which has a pane for each ringer. */
export const family: Plate = {
  sun: { x: 500, y: -700 },
  draw(on) {
    cutWall(on)
    const { x, y } = LAST_WINDOW
    const outline = lancet(x, y, 520, 852)
    cutFrame(on, "frame", lancet(x, y + 28, 576, 924))
    const inside = within(on, outline)
    const ground = y - LAST_STANDS
    const middle = ground - 140
    const air = { unlit: 0.26, lead: 5, inner: 2.8, shines: true }
    const sky = inside("sky")
    sky(outline, {
      ...air,
      colors: ["#4a4a9e", "#5a4a9a", "#3f5298"],
      light: 0.62,
      cut: fan(x, middle, 9, [1, 300, 420]),
    })
    sky(ellipse(x, middle, 226, 226, 48), {
      ...air,
      colors: ["#c46a6a", "#d47c62", "#b45a78"],
      light: 0.72,
      cut: fan(x, middle, 16),
    })
    sky(ellipse(x, middle, 146, 146, 40), {
      ...air,
      colors: ["#ffcf7a", "#ffdc94"],
      light: 0.95,
      cut: fan(x, middle, 10, [46]),
    })
    inside("panel")(box(x - 260, ground, 520, LAST_STANDS), PANEL_GLASS)
    inside("frame")(box(x - 260, ground, 520, 17), {
      colors: ["#ffd564", "#ffc23e", "#ffe08a"],
      light: 1.02,
      unlit: 0.5,
      cut: strips(0, 74),
      lead: 5,
    })

    const left = FIRST.x - CELL.width / 2 - 8
    const right = left + COLUMNS * CELL.width + 16
    const top = 112
    const half = (left + right) / 2
    cutPanel(on, "wood", [
      left,
      y,
      left,
      top + 34,
      left + 180,
      top + 9,
      half,
      top,
      right - 180,
      top + 9,
      right,
      top + 34,
      right,
      y,
    ])
    on("wood")(box(left, LEDGE, right - left, 14), {
      colors: ["#8a6a2e", "#a07a34"],
      light: 0.8,
      unlit: 0.5,
      cut: strips(0, 90),
      lead: 5,
    })
    for (let pane = 0; pane < FAMILY_PANES; pane += 1) {
      const at = placeOfPane(pane)
      const { width, height } = PANE
      const shape = arch(at.x, at.y, width, height)
      const colors = HUES[(pane * 2 + Math.floor(pane / COLUMNS)) % HUES.length]
      within(on, shape)(`pane ${pane}`)(shape, {
        colors,
        light: 0.8,
        unlit: 0.22,
        cut: fan(at.x, at.y - 62, 9, [40]),
        inner: 2.2,
        lead: 7,
      })
      on(`pane ${pane}`)(box(at.x - width / 2, at.y - 9, width, 10), {
        colors: ["#ffd564", "#ffc23e"],
        light: 1,
        unlit: 0.32,
        cut: strips(0, 42),
        lead: 4,
      })
    }
  },
}
