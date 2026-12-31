import { bricks, fan, shards, strips } from "@/src/draw/glass/cuts"
import { arch, box, ellipse } from "@/src/draw/glass/shapes"
import { looksOf } from "@/src/draw/parts"
import { parts } from "@/src/sim/parts"
import {
  CASTLE,
  placeOfCandle,
  placeOfDoor,
  storeyHigh,
} from "@/src/session/places"
import { candleNames } from "@/src/sim/candles"
import type { On, Plate } from "./plate"
import { cutFrame, cutWall, PANEL_GLASS, within } from "./wall"

/** The window with the steps that the candles stand on. */
const WINDOW = { x: 684, y: 992, w: 1156, h: 860 }
/** Below the candles, where it says what the chosen one does. */
export const GATE_WORDS = { x: WINDOW.x, top: 760, bottom: WINDOW.y }
const MOON = { x: 684, y: 216 }
/** How wide the door into a part is, and how high, as on the page before it. */
export const doorSize = (part: number) =>
  part > 0 ? { w: 78, h: 88 } : { w: 124, h: 172 }
const GOLD = ["#ffd564", "#ffc23e", "#f5ae32"]

/** One storey of the castle: its wall, its door, and stairs up to the next one. */
const cutStorey = (on: On, part: number) => {
  const { x, y } = placeOfDoor(part)
  const high = storeyHigh(part)
  const { glass, light } = looksOf(part)
  const left = CASTLE.x - CASTLE.wide / 2
  const wall = box(left, y - high, CASTLE.wide, high)
  const inside = within(on, wall)
  inside(`storey ${part}`)(wall, {
    colors: glass,
    light: 0.62,
    unlit: 0.3,
    cut: bricks(84, high / 3, part + 2),
    lead: 7,
  })
  const { w, h } = doorSize(part)
  const group = part > 0 ? `door ${part}` : "door"
  cutFrame(on, "gate", arch(x, y + 6, w + 24, h + 20), 30)
  const outline = arch(x, y - 6, w, h)
  inside(group)(outline, {
    colors: light,
    light: 0.95,
    unlit: 0.2,
    cut: fan(x, y - h * 0.5, 11, [1, h * 0.36]),
    shines: true,
  })
  // It goes on by a stair at the far end, and there is none over the last.
  const steps = part < parts.length - 1 ? 6 : 0
  const from = CASTLE.x + CASTLE.wide / 2 - 92
  for (let step = 0; step < steps; step += 1) {
    const tall = ((step + 1) / steps) * (high - 16)
    inside(`storey ${part}`)(box(from + step * 14, y - tall, 15, tall), {
      colors: light,
      light: 0.6,
      unlit: 0.3,
      lead: 4,
    })
  }
  on("beams")(box(left - 14, y - 8, CASTLE.wide + 28, 17), {
    colors: GOLD,
    light: 0.9,
    unlit: 0.5,
    cut: strips(0, 66),
    lead: 5,
  })
}

/** Battlements, as it has more in it than anybody has counted. */
const cutTop = (on: On) => {
  const last = parts.length - 1
  const y = placeOfDoor(last).y - storeyHigh(last)
  const left = CASTLE.x - CASTLE.wide / 2 - 14
  const each = (CASTLE.wide + 28) / 9
  for (let i = 0; i < 9; i += 2) {
    on("gate")(box(left + i * each, y - 34, each, 34), {
      colors: ["#8a7a9e", "#9a88ac", "#7c6e94"],
      light: 0.62,
      unlit: 0.5,
      lead: 6,
    })
  }
  on("beams")(box(left, y - 8, CASTLE.wide + 28, 17), {
    colors: GOLD,
    light: 0.9,
    unlit: 0.5,
    cut: strips(0, 66),
    lead: 5,
  })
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

    for (const part of parts.keys()) cutStorey(on, part)
    cutTop(on)
  },
}
