import { fan, shards } from "@/src/draw/glass/cuts"
import { box, ellipse } from "@/src/draw/glass/shapes"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import type { Plate } from "./plate"

const SUN = { x: 960, y: 520 }
const RINGS: readonly (readonly [number, readonly string[], number])[] = [
  [900, ["#4a78c8", "#5a88d0", "#4470c0"], 0.66],
  [680, ["#6aa4dc", "#7ab0e0", "#5e98d4"], 0.72],
  [480, ["#f0b878", "#f4c488", "#e8a870"], 0.78],
  [310, ["#ffd484", "#ffdc98", "#ffc870"], 0.9],
]

/** The sky behind the castle on the last good day. */
export const opening: Plate = {
  sun: { x: 960, y: -700 },
  draw(on) {
    const sky = on("sky")
    sky(box(0, 0, STAGE_WIDTH, STAGE_HEIGHT), {
      colors: ["#3a5cb0", "#4468b8", "#3454a6"],
      light: 0.56,
      unlit: 0.24,
      cut: fan(SUN.x, SUN.y, 15, [1, 1000]),
      lead: 0,
    })
    RINGS.forEach(([size, colors, light], i) =>
      sky(ellipse(SUN.x, SUN.y, size, size * 0.9, 64), {
        colors,
        light,
        unlit: 0.14,
        cut: fan(SUN.x, SUN.y, 24 - i * 3),
        shines: i > 1,
        lead: 6,
      }),
    )
    for (const [x, y, wide, high] of [
      [300, 250, 190, 56],
      [420, 300, 150, 44],
      [1590, 190, 210, 58],
      [1470, 244, 140, 40],
      [1730, 420, 130, 36],
    ]) {
      on("clouds")(ellipse(x, y, wide, high, 30), {
        colors: ["#fff4e0", "#f4e4f0", "#ffe8d0"],
        light: 0.92,
        unlit: 0.16,
        cut: shards(74, x),
        lead: 6,
      })
    }
    // They were there all along, but it takes a night to see them.
    for (const [x, y, size] of [
      [150, 130, 15],
      [380, 420, 12],
      [560, 130, 17],
      [760, 60, 11],
      [1200, 110, 14],
      [1390, 380, 12],
      [1650, 330, 17],
      [1820, 150, 13],
      [210, 610, 13],
      [1760, 620, 12],
    ]) {
      on("stars")(
        Array.from({ length: 8 }, (_, i) => {
          const far = i % 2 ? size * 0.42 : size * 1.4
          const turn = (i / 8) * Math.PI * 2
          return [x + Math.sin(turn) * far, y - Math.cos(turn) * far]
        }).flat(),
        { colors: ["#fff3c4"], light: 1.2, unlit: 0.5, lead: 2 },
      )
    }
  },
}
