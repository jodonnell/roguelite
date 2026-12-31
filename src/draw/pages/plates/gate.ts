import { bricks, fan, shards, strips } from "@/src/draw/glass/cuts"
import { arch, box, ellipse } from "@/src/draw/glass/shapes"
import { looksOf } from "@/src/draw/parts"
import { parts } from "@/src/sim/parts"
import { GATE_PLACE, placeOfCandle, placeOfDoor } from "@/src/session/places"
import { candleNames } from "@/src/sim/candles"
import type { On, Plate } from "./plate"
import { cutFrame, cutWall, PANEL_GLASS, within } from "./wall"

/** The window with the steps that the candles stand on. */
const WINDOW = { x: 684, y: 992, w: 1156, h: 860 }
/** Below the candles, where it says what the chosen one does. */
export const GATE_WORDS = { x: WINDOW.x, top: 760, bottom: WINDOW.y }
const MOON = { x: 684, y: 216 }
const DOOR = { x: GATE_PLACE.x, y: 936, w: 276, h: 470 }
/** The doors into the parts further in. */
const SIDE_DOOR = { w: 100, h: 196 }

/** One that leads straight into a part, in the light that is there. */
const cutSideDoor = (on: On, part: number) => {
  const { x, y } = placeOfDoor(part)
  const { w, h } = SIDE_DOOR
  const { light } = looksOf(part)
  const outline = arch(x, y, w, h)
  cutFrame(on, "gate", arch(x, y + 14, w + 30, h + 30), 38)
  const inside = within(on, outline)
  const sun = { x: x + 14, y: y - 118 }
  inside(`door ${part}`)(outline, {
    colors: light,
    light: 0.9,
    unlit: 0.2,
    cut: fan(sun.x, sun.y, 11, [1, 66]),
    shines: true,
  })
  // The stairs up to it, one more for each part
  for (let step = 0; step <= part; step += 1) {
    inside(`door ${part}`)(
      box(x - w / 2 + step * 20, y - (step + 1) * 17, w - step * 20, 17),
      { colors: looksOf(part).glass, light: 0.66, unlit: 0.34, lead: 4 },
    )
  }
}

/** The night before a castle, with two steps for the candles. */
export const gatePlate: Plate = {
  sun: { x: 960, y: -700 },
  draw(on) {
    cutWall(on)
    const { x, y, w, h } = WINDOW
    const outline = arch(x, y, w, h)
    cutFrame(on, "frame", arch(x, y + 28, w + 60, h + 58))
    const inside = within(on, outline)
    const night = inside("night")
    night(outline, {
      colors: ["#22307e", "#2a2c78", "#1f3f86", "#33307e"],
      light: 0.5,
      unlit: 0.3,
      cut: fan(MOON.x, MOON.y, 12, [1, 300, 560]),
    })
    night(ellipse(MOON.x, MOON.y, 170, 170, 40), {
      colors: ["#4a5ab0", "#5468bc", "#4450a4"],
      light: 0.6,
      unlit: 0.3,
      cut: fan(MOON.x, MOON.y, 12),
      shines: true,
    })
    night(ellipse(MOON.x, MOON.y, 50, 50, 28), {
      colors: ["#fff2c0", "#ffe9a8"],
      light: 0.95,
      unlit: 0.5,
      cut: shards(40, 6),
      shines: true,
    })
    // Dark hills, so that a flame is the brightest there is.
    night(
      [
        80, 1000, 80, 420, 300, 372, 520, 440, 760, 380, 960, 452, 1300, 400,
        1300, 1000,
      ],
      {
        colors: ["#1f3a5e", "#26406a", "#1c3454"],
        light: 0.42,
        unlit: 0.36,
        cut: shards(104, 5),
        isSoft: true,
      },
    )
    for (const [i, name] of candleNames.entries()) {
      // Each has some air of its own, which its flame lights.
      const at = placeOfCandle(name)
      inside(`air ${i}`)(ellipse(at.x, at.y - 116, 90, 104, 28), {
        colors: ["#5a4a8e", "#6a5296", "#4e468a"],
        light: 0.6,
        unlit: 0.3,
        cut: fan(at.x, at.y - 116, 9),
        inner: 2.4,
        lead: 4,
      })
    }
    for (const top of [placeOfCandle(candleNames[0]).y, 716]) {
      inside("steps")(box(x - w / 2, top - 6, w, 34), {
        colors: ["#8a7a9e", "#9a88ac", "#7c6e94"],
        light: 0.66,
        unlit: 0.5,
        cut: strips(0, 82),
        lead: 6,
      })
    }
    inside("panel")(
      box(x - w / 2, GATE_WORDS.top, w, y - GATE_WORDS.top),
      PANEL_GLASS,
    )
    inside("frame")(box(x - w / 2, GATE_WORDS.top - 9, w, 16), {
      colors: ["#ffd564", "#ffc23e", "#ffe08a", "#f5ae32"],
      light: 1,
      unlit: 0.5,
      cut: strips(0, 71),
      lead: 5,
    })

    const door = arch(DOOR.x, DOOR.y, DOOR.w, DOOR.h)
    cutFrame(
      on,
      "gate",
      arch(DOOR.x, DOOR.y + 24, DOOR.w + 66, DOOR.h + 58),
      62,
    )
    const within2 = within(on, door)
    within2("door")(door, {
      colors: ["#ffb648", "#ffa53a", "#ffc868", "#f59a3a"],
      light: 0.95,
      unlit: 0.24,
      cut: fan(DOOR.x, DOOR.y - 180, 13, [1, 130, 230]),
      shines: true,
    })
    within2("door")(ellipse(DOOR.x, DOOR.y - 180, 96, 118, 30), {
      colors: ["#fff0b8", "#ffe59a"],
      light: 1.2,
      unlit: 0.28,
      cut: fan(DOOR.x, DOOR.y - 180, 9, [48]),
      shines: true,
    })
    within2("gate")(box(DOOR.x - DOOR.w / 2, DOOR.y - 26, DOOR.w, 40), {
      colors: ["#6a5a7e", "#7a688c"],
      light: 0.6,
      unlit: 0.5,
      cut: bricks(66, 60, 2),
    })
    // The points of what can come down there
    for (let i = 0; i < 5; i += 1) {
      const bar = DOOR.x + (i - 2) * 54
      within2("gate")(
        [bar - 9, 440, bar + 9, 440, bar + 9, 566, bar, 592, bar - 9, 566],
        { colors: ["#4a4a7e", "#5a5a92"], light: 0.6, unlit: 0.5, lead: 5 },
      )
    }
    for (const part of parts.keys()) if (part > 0) cutSideDoor(on, part)
  },
}
