import { bricks, fan } from "@/src/draw/glass/cuts"
import { box } from "@/src/draw/glass/shapes"
import { DEED_PANE, DEED_WINDOW, placeOfDeed } from "@/src/session/places"
import { deedNames, deedOf, isFolly } from "@/src/sim/deeds"
import type { Plate } from "./plate"
import { cutFrame, cutPanel, cutWall } from "./wall"

export const DEED_PANEL = { x: 1636, top: 150, width: 440, height: 826 }

/** A deed that was done lights its pane in one of these. */
const COLORS = {
  gold: ["#e0963a", "#ffbe52", "#f0a844"],
  first: ["#3a8ac4", "#5ab0e0", "#4a9cd0"],
  last: ["#3a9a86", "#5ac0a4", "#48ac94"],
  boon: ["#7a56b8", "#9a78d8", "#8a66c8"],
}
/** The funny ones are pink, whatever they are good for. */
const PINK = ["#c4588e", "#ee8abc", "#d870a4"]

/** A window with a pane for each deed there is. */
export const chroniclePlate: Plate = {
  sun: { x: 700, y: -700 },
  draw(on) {
    cutWall(on)
    const { left, top, width, height } = DEED_WINDOW
    cutFrame(on, "frame", box(left - 26, top - 26, width + 52, height + 52), 84)
    on("frame")(box(left - 4, top - 4, width + 8, height + 8), {
      colors: ["#2a2f7a", "#33388a", "#262a6c"],
      light: 0.5,
      unlit: 0.5,
      cut: bricks(DEED_PANE.width / 2, DEED_PANE.height / 2),
    })
    for (const name of deedNames) {
      const { x, y } = placeOfDeed(name)
      const { width: w, height: h } = DEED_PANE
      const { type } = deedOf(name).reward
      on(name)(box(x - w / 2 + 5, y - h / 2 + 5, w - 10, h - 10), {
        colors: isFolly(name) ? PINK : COLORS[type],
        light: 0.8,
        unlit: 0.2,
        cut: fan(x, y, 8, [1, 50]),
        inner: 2.2,
        lead: 6,
        shines: true,
      })
    }
    const { x, width: wide, height: high } = DEED_PANEL
    cutPanel(on, "panel", box(x - wide / 2, DEED_PANEL.top, wide, high))
  },
}
