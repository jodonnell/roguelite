import { bricks, fan, strips } from "@/src/draw/glass/cuts"
import { arch, box, ellipse, lancet } from "@/src/draw/glass/shapes"
import type { Plate } from "./plate"
import { cutFrame, cutPanel, cutWall, PANEL_GLASS, within } from "./wall"

/** Where whoever goes today stands, and what is told beside it. */
export const DAILY_WINDOW = { x: 420, y: 992, w: 560, h: 852, stands: 300 }
export const DAILY_PANEL = { x: 1296, top: 150, width: 1080, height: 560 }
/** The last days, each in a pane of its own. */
export const DAILY_WEEK = 7
export const placeOfDay = (i: number) => ({
  x: DAILY_PANEL.x + (i - (DAILY_WEEK - 1) / 2) * 156,
  y: 988,
})

/** The sun over a castle that is there for one day. */
export const dailyPlate: Plate = {
  sun: { x: 960, y: -700 },
  draw(on) {
    cutWall(on)
    const { x, y, w, h, stands } = DAILY_WINDOW
    const outline = lancet(x, y, w, h)
    cutFrame(on, "frame", lancet(x, y + 28, w + 60, h + 74))
    const inside = within(on, outline)
    const sky = inside("sky")
    const sun = { x, y: y - stands - 160 }
    const air = { unlit: 0.3, lead: 5, inner: 2.8, shines: true }
    sky(outline, {
      ...air,
      colors: ["#3a8ac4", "#4a9cd0", "#3478b4"],
      light: 0.66,
      cut: fan(sun.x, sun.y, 10, [1, 300, 420]),
    })
    sky(ellipse(sun.x, sun.y, 236, 236, 48), {
      ...air,
      colors: ["#ffb35a", "#ffc67a", "#ffa84a"],
      light: 0.78,
      // Long and short rays, as on a sundial
      cut: fan(sun.x, sun.y, 24),
    })
    sky(ellipse(sun.x, sun.y, 152, 152, 40), {
      ...air,
      colors: ["#fff0b8", "#ffe9a0"],
      light: 0.98,
      cut: fan(sun.x, sun.y, 12, [60]),
    })
    inside("panel")(box(x - w / 2, y - stands, w, stands), PANEL_GLASS)
    inside("frame")(box(x - w / 2, y - stands, w, 17), {
      colors: ["#ffd564", "#ffc23e", "#ffe08a", "#f5ae32"],
      light: 1.02,
      unlit: 0.5,
      cut: strips(0, 71),
      lead: 5,
    })
    const { top, width, height } = DAILY_PANEL
    const left = DAILY_PANEL.x - width / 2
    cutPanel(on, "panel", box(left, top, width, height))
    for (let i = 0; i < DAILY_WEEK; i += 1) {
      const at = placeOfDay(i)
      cutFrame(on, "frame", arch(at.x, at.y + 12, 148, 210), 60)
      on(`day ${i}`)(arch(at.x, at.y, 122, 184), {
        colors: ["#e0963a", "#ffbe52", "#f0a844", "#ffd070"],
        light: 0.95,
        unlit: 0.18,
        cut: fan(at.x, at.y - 96, 9, [1, 44]),
        shines: true,
      })
      on("panel")(box(at.x - 61, at.y - 40, 122, 40), {
        ...PANEL_GLASS,
        cut: bricks(62, 60),
      })
    }
  },
}
