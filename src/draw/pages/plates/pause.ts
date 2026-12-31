import { fan, strips, whole } from "@/src/draw/glass/cuts"
import { box, ellipse, type Points } from "@/src/draw/glass/shapes"
import { MOST_VOLUME, VOLUME_ROWS } from "@/src/session/volume"
import type { Plate } from "./plate"
import { cutPanel, growBy, within } from "./wall"

const PANEL: Points = [
  350, 972, 350, 176, 560, 132, 960, 114, 1360, 132, 1570, 176, 1570, 972,
]
/** The panel lies on the run, with its frame. Around it there is nothing. */
export const PAUSE_OUTLINE = growBy(PANEL, 25)
/** The round window that the hero stands in. */
export const PAUSE_ROUND = { x: 560, y: 336, radius: 134 }

const PANE = { width: 44, gap: 9 }
const FIRST = { x: 912, y: 798 }
const ROW_HEIGHT = 84

/** Where a pane of the volume is: the louder, the taller. */
export const placeOfLevel = (row: number, level: number) => ({
  x: FIRST.x + level * (PANE.width + PANE.gap),
  y: FIRST.y + row * ROW_HEIGHT,
  width: PANE.width,
  height: 26 + level * 3.6,
})

/** How loud it is, as panes that are lit. */
export const pause: Plate = {
  sun: { x: 960, y: -700 },
  draw(on) {
    cutPanel(on, "panel", PANEL)
    const { x, y, radius } = PAUSE_ROUND
    on("frame")(ellipse(x, y, radius + 16, radius + 16, 48), {
      colors: ["#c89a3c", "#e0b04a", "#b08434"],
      light: 0.8,
      unlit: 0.55,
      cut: fan(x, y, 18),
      lead: 6,
    })
    within(on, ellipse(x, y, radius, radius, 48))("round")(
      ellipse(x, y, radius, radius, 48),
      {
        colors: ["#e0905a", "#d4785e", "#f0ac66"],
        light: 0.8,
        unlit: 0.4,
        cut: fan(x, y, 12, [58]),
        lead: 6,
      },
    )
    on("frame")(box(420, 700, 1080, 10), {
      colors: ["#c89a3c", "#e0b04a", "#b08434"],
      light: 0.8,
      unlit: 0.55,
      cut: strips(0, 90),
      lead: 4,
    })
    VOLUME_ROWS.forEach((name, row) => {
      for (let level = 0; level < MOST_VOLUME; level += 1) {
        const at = placeOfLevel(row, level)
        on(`${name} ${level}`)(
          box(at.x, at.y - at.height, at.width, at.height),
          {
            colors: row === 0 ? ["#ffc84a", "#ffd564"] : ["#4ec8c0", "#62d6c8"],
            light: 0.95,
            unlit: 0.26,
            cut: whole,
            lead: 6,
          },
        )
      }
    })
  },
}
