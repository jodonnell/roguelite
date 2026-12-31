import { whole } from "@/src/draw/glass/cuts"
import { box, type Points } from "@/src/draw/glass/shapes"
import { SLOTS } from "@/src/session/bindings"
import { BINDING_ROWS, COLUMNS } from "@/src/session/menu"
import type { Plate } from "./plate"
import { cutPanel, growBy } from "./wall"

const PANEL: Points = [
  240, 1024, 240, 96, 600, 62, 960, 48, 1320, 62, 1680, 96, 1680, 1024,
]
export const BINDINGS_OUTLINE = growBy(PANEL, 25)

const TOP = 228
/** All rows share this, however many there are. */
const HEIGHT = 636
const ACTION_ROWS = BINDING_ROWS.length - 1
const PITCH = Math.min(56, HEIGHT / ACTION_ROWS)
const KEYS = { x: 636, width: 145, pitch: 153 }
const PADS = { x: 1278, width: 78, pitch: 85.5 }

/** Where a key is shown. The last row has one wide place alone. */
export const placeOfSlot = (row: (typeof BINDING_ROWS)[number], at: number) => {
  if (row === "reset") return { x: 700, y: 866, width: 520, height: 46 }
  const isKey = at < SLOTS
  const { x, width, pitch } = isKey ? KEYS : PADS
  return {
    x: x + (isKey ? at : at - SLOTS) * pitch,
    y: TOP + BINDING_ROWS.indexOf(row) * PITCH - (PITCH - 9) / 2,
    width,
    height: PITCH - 9,
  }
}

/** A pane for each key and each button that can be set. */
export const bindingsPlate: Plate = {
  sun: { x: 960, y: -700 },
  draw(on) {
    cutPanel(on, "panel", PANEL)
    for (const row of BINDING_ROWS) {
      const count = row === "reset" ? 1 : COLUMNS
      for (let at = 0; at < count; at += 1) {
        const { x, y, width, height } = placeOfSlot(row, at)
        on(`${row} ${at}`)(box(x, y, width, height), {
          colors: at < SLOTS ? ["#6a7ad8", "#5f6fd0"] : ["#4aa8b0", "#409aa6"],
          light: 0.95,
          unlit: 0.24,
          cut: whole,
          lead: 6,
        })
      }
    }
  },
}
