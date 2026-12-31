import { fan, strips } from "@/src/draw/glass/cuts"
import { box, ellipse, type Points } from "@/src/draw/glass/shapes"
import type { On } from "./plate"
import { cutFrame, growBy, PANEL_GLASS, within } from "./wall"

/** The list of what was found, beside the bookmark: a window for each find. */
const LEFT = 1360
const RIGHT = 1880
const HEAD = 197
export const FOUND_ROWS = 5
export const FOUND_ROW = { height: 155, width: RIGHT - LEFT }
/** So far from the left the words begin. */
export const FOUND_WORDS = 134
export const FOUND_HEAD = { x: (LEFT + RIGHT) / 2, y: 158 }
const BOTTOM = HEAD + FOUND_ROWS * FOUND_ROW.height
const PANEL: Points = [
  LEFT,
  BOTTOM,
  LEFT,
  144,
  LEFT + 120,
  122,
  FOUND_HEAD.x,
  114,
  RIGHT - 120,
  122,
  RIGHT,
  144,
  RIGHT,
  BOTTOM,
]
export const FOUND_OUTLINE = growBy(PANEL, 25)

/** The middle of the round window in each row. */
export const placeOfFound = (row: number) => ({
  x: LEFT + 66,
  y: HEAD + (row + 0.5) * FOUND_ROW.height,
  radius: 50,
})

const GOLD = {
  colors: ["#c89a3c", "#e0b04a", "#b08434"],
  light: 0.8,
  unlit: 0.55,
  lead: 5,
}
const SKIES = [
  ["#2f7fb4", "#3a94bc", "#2a6ca6"],
  ["#6a50b8", "#7c62c8", "#5a46a6"],
  ["#2f8f8c", "#3ea698", "#287a86"],
]

/** The rows are lit one by one, for as many finds as there are. */
export const cutFound = (on: On) => {
  cutFrame(on, "found", growBy(PANEL, 21), 84)
  const inside = within(on, PANEL)
  inside("found")(box(LEFT, 100, FOUND_ROW.width, HEAD - 100), {
    colors: ["#33307e", "#3c3890", "#2d3a86"],
    light: 0.56,
    unlit: 0.6,
    cut: fan(FOUND_HEAD.x, 420, 44),
    even: 1,
    inner: 1.8,
  })
  for (let row = 0; row < FOUND_ROWS; row += 1) {
    const { x, y, radius } = placeOfFound(row)
    const top = HEAD + row * FOUND_ROW.height
    const group = `found ${row}`
    on(group)(box(LEFT, top, FOUND_ROW.width, FOUND_ROW.height), PANEL_GLASS)
    on(group)(ellipse(x, y, radius + 11, radius + 11, 40), {
      ...GOLD,
      cut: fan(x, y, 12),
    })
    on(group)(ellipse(x, y, radius, radius, 40), {
      colors: SKIES[row % SKIES.length],
      light: 0.72,
      unlit: 0.3,
      cut: fan(x, y, 10),
      inner: 2.6,
      shines: true,
    })
  }
  for (let row = 0; row < FOUND_ROWS; row += 1) {
    const top = HEAD + row * FOUND_ROW.height
    on("found")(box(LEFT, top - 5, FOUND_ROW.width, 10), {
      ...GOLD,
      cut: strips(0, 74),
      lead: 4,
    })
  }
}
