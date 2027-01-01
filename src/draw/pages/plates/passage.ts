import { bricks, fan, shards, strips } from "@/src/draw/glass/cuts"
import { arch, box, ellipse } from "@/src/draw/glass/shapes"
import { looksOf } from "@/src/draw/parts"
import { parts } from "@/src/sim/parts"
import type { Plate } from "./plate"
import { cutFrame, cutPanel, cutWall, within } from "./wall"

/* The castle cut open, one storey over the other: one for each part of it. */

const WINDOW = { x: 640, y: 1016, w: 1000, h: 950 }
/** Where the name of the part is told. */
export const PASSAGE_WORDS = { x: 1518, y: 540, w: 620, h: 420 }

const GROUND = 960
const ROOF = 330
const HIGH = (GROUND - ROOF) / parts.length
/** How wide the house is at the ground, and at the roof. */
const WIDE = { ground: 700, roof: 520 }
const SHAFT = 128
const MOON = { x: 900, y: 226 }

const wideAt = (y: number) =>
  WIDE.roof + ((WIDE.ground - WIDE.roof) * (y - ROOF)) / (GROUND - ROOF)

/** The floor of the stairs beside a part, on which its ringer stands. */
export const storeyOf = (part: number) => {
  const y = GROUND - part * HIGH
  return { x: WINDOW.x, y, left: WINDOW.x - wideAt(y) / 2, high: HIGH }
}

export const passagePlate: Plate = {
  sun: { x: 640, y: -600 },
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
      cut: fan(MOON.x, MOON.y, 12, [1, 260, 520]),
    })
    night(ellipse(MOON.x, MOON.y, 58, 58, 32), {
      colors: ["#fff2c0", "#ffe9a8"],
      light: 0.95,
      unlit: 0.5,
      cut: shards(44, 6),
      shines: true,
    })
    night([100, 1016, 100, 900, 380, 850, 900, 880, 1180, 840, 1180, 1016], {
      colors: ["#1f3a5e", "#26406a", "#1c3454"],
      light: 0.42,
      unlit: 0.36,
      cut: shards(96, 5),
      isSoft: true,
    })

    // The roof, with a flag of glass on it that nobody has taken in
    const wide = WIDE.roof
    inside("roof")(
      [
        x - wide / 2 - 34,
        ROOF + 4,
        x - 40,
        168,
        x + 60,
        168,
        x + wide / 2 + 34,
        ROOF + 4,
      ],
      {
        colors: ["#6a4a9a", "#7a54a4", "#5a428e"],
        light: 0.7,
        unlit: 0.4,
        cut: bricks(62, 38, 4),
        lead: 7,
      },
    )
    parts.forEach((_, part) => {
      const { y: floor } = storeyOf(part)
      const top = floor - HIGH
      const [low, high] = [wideAt(floor) / 2, wideAt(top) / 2]
      const { glass, light } = looksOf(part)
      const storey = inside(`storey ${part}`)
      storey([x - low, floor, x - high, top, x + high, top, x + low, floor], {
        colors: glass,
        light: 0.72,
        unlit: 0.24,
        cut: bricks(92, HIGH / 3, part + 2),
        lead: 7,
      })
      // Halls with someone's light in them, and stairs beside those
      const halls = 3
      const from = x - high + SHAFT
      const each = (high * 2 - SHAFT - 26) / halls
      for (let i = 0; i < halls; i += 1) {
        const middle = from + each * (i + 0.5)
        storey(arch(middle, floor - 26, each - 26, HIGH - 52), {
          colors: light,
          light: 1,
          unlit: 0.2,
          cut: fan(middle, floor - 30, 9, [HIGH * 0.42]),
          shines: true,
          lead: 6,
        })
      }
      const steps = 6
      for (let i = 0; i < steps; i += 1) {
        const isBack = part % 2 === 1
        const across = isBack ? steps - 1 - i : i
        const tall = ((i + 1) / steps) * (HIGH - 34)
        storey(
          box(
            x - high + 14 + (across * (SHAFT - 26)) / steps,
            floor - tall,
            (SHAFT - 26) / steps + 1,
            tall,
          ),
          { colors: light, light: 0.8, unlit: 0.3, lead: 4.5 },
        )
      }
      inside("beams")(box(x - low - 16, floor - 12, low * 2 + 32, 22), {
        colors: ["#ffd564", "#ffc23e", "#f5ae32"],
        light: 0.9,
        unlit: 0.45,
        cut: strips(0, 66),
        lead: 5,
      })
    })
    const { x: at, y: middle, w: across, h: tall } = PASSAGE_WORDS
    cutPanel(on, "panel", box(at - across / 2, middle - tall / 2, across, tall))
  },
}
