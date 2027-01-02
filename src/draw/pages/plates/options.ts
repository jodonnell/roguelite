import { strips, whole } from "@/src/draw/glass/cuts"
import { box, type Points } from "@/src/draw/glass/shapes"
import { COMFORT_CHOICES } from "@/src/session/comfort"
import {
  isComfort,
  isDeed,
  OPTION_ROWS,
  type OptionRow,
} from "@/src/session/menu"
import { MOST_VOLUME } from "@/src/session/volume"
import type { On, Plate } from "./plate"
import { cutPanel, growBy } from "./wall"

const PANEL: Points = [
  330, 1024, 330, 96, 620, 62, 960, 48, 1300, 62, 1590, 96, 1590, 1024,
]
export const OPTIONS_OUTLINE = growBy(PANEL, 25)

/** The rows that belong together have a bar of gold under them. */
const LAST_OF_GROUP: readonly OptionRow[] = [
  "sounds",
  "screen",
  "counts",
  "foes",
]
export const ROW = { top: 184, height: 44, gap: 15 }
/** Where the panes of a row are. */
export const OPTION_PANES = { x: 880, width: 620, gap: 9, height: 38 }

/** The middle of a row. */
export const heightOfOption = (row: OptionRow): number => {
  const i = OPTION_ROWS.indexOf(row)
  const gaps = LAST_OF_GROUP.filter((last) => OPTION_ROWS.indexOf(last) < i)
  return ROW.top + i * ROW.height + gaps.length * ROW.gap
}

/** How many panes a row has, one for each thing that can be chosen. */
export const panesOfOption = (row: OptionRow): number => {
  if (isComfort(row)) return COMFORT_CHOICES[row].length
  if (row === "screen") return 2
  return isDeed(row) ? 1 : MOST_VOLUME
}

export const placeOfPane = (row: OptionRow, pane: number) => {
  const { x, width, gap, height } = OPTION_PANES
  const count = panesOfOption(row)
  const wide = (width - gap * (count - 1)) / count
  // The louder, the taller
  const high = count === MOST_VOLUME ? 18 + pane * 2.7 : height
  const bottom = heightOfOption(row) + height / 2
  return {
    x: x + pane * (wide + gap),
    y: bottom - high,
    width: wide,
    height: high,
  }
}

const COLORS: Partial<Record<OptionRow, readonly string[]>> = {
  music: ["#4ec8c0", "#62d6c8"],
  sounds: ["#c79af0", "#b98ae8"],
}
const CHOICE = ["#ffbe4a", "#ffb644"]

const cutBar = (on: On, x: number, y: number, width: number) =>
  on("frame")(box(x, y - 4, width, 8), {
    colors: ["#c89a3c", "#e0b04a", "#b08434"],
    light: 0.8,
    unlit: 0.55,
    cut: strips(0, 90),
    lead: 4,
  })

/** Rows of panes, of which those that are chosen are lit. */
export const optionsPlate: Plate = {
  sun: { x: 960, y: -700 },
  draw(on) {
    cutPanel(on, "panel", PANEL)
    for (const row of LAST_OF_GROUP) {
      cutBar(on, 420, heightOfOption(row) + (ROW.height + ROW.gap) / 2, 1080)
    }
    for (const row of OPTION_ROWS) {
      for (let pane = 0; pane < panesOfOption(row); pane += 1) {
        const { x, y, width, height } = placeOfPane(row, pane)
        on(`${row} ${pane}`)(box(x, y, width, height), {
          colors: COLORS[row] ?? CHOICE,
          light: 0.95,
          unlit: 0.17,
          cut: whole,
          // As calm as what is behind it, for the words on it
          even: 0.75,
          lead: 6,
        })
      }
    }
  },
}
