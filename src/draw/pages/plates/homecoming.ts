import { fan, shards, strips } from "@/src/draw/glass/cuts"
import { box, ellipse } from "@/src/draw/glass/shapes"
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/src/draw/size"
import type { Plate } from "./plate"
import { PANEL_GLASS } from "./wall"

/** Where the lamp in the belfry is, once all of the castle is seen. */
export const LAMP = { x: 960, y: 384 }
/** The words, on dark glass below the hill. */
export const HOME_WORDS = { x: 960, top: 958 }

/** Rings of light around the lamp, from the outside. */
const RINGS: readonly (readonly [number, readonly string[], number])[] = [
  [860, ["#3a4aa6", "#4450ae", "#33469c"], 0.6],
  [650, ["#6a56b4", "#7860bc", "#5e4ca8"], 0.66],
  [470, ["#b4608e", "#c06c90", "#a65690"], 0.74],
  [310, ["#f0a468", "#f4b070", "#e8965e"], 0.86],
  [180, ["#ffd88a", "#ffe09a", "#ffcc74"], 1],
]

const hills = (from: number, by: number, seed: number) => [
  -40,
  STAGE_HEIGHT,
  ...Array.from({ length: 13 }, (_, i) => {
    const x = -40 + (i / 12) * 2000
    return [x, from + Math.sin(i * 1.3 + seed) * by + Math.cos(i * 0.7) * by]
  }).flat(),
  1960,
  STAGE_HEIGHT,
]

/** The night around the castle, and the light that goes out over the hills. */
export const homecomingPlate: Plate = {
  sun: { x: LAMP.x, y: -700 },
  draw(on) {
    on("night")(box(0, 0, STAGE_WIDTH, STAGE_HEIGHT), {
      colors: ["#22307e", "#2a2c78", "#1f3f86", "#2c2a72"],
      light: 0.5,
      unlit: 0.3,
      cut: fan(LAMP.x, LAMP.y, 15, [1, 1000]),
      lead: 6,
    })
    RINGS.forEach(([size, colors, light], i) =>
      on(`ring ${i}`)(ellipse(LAMP.x, LAMP.y, size, size * 0.9, 72), {
        colors,
        light,
        unlit: 0.16 - i * 0.02,
        cut: fan(LAMP.x, LAMP.y, 26 - i * 3),
        shines: i > 1,
        lead: 6,
      }),
    )
    for (const [x, y, size] of [
      [120, 110, 16],
      [300, 250, 12],
      [470, 90, 13],
      [210, 430, 12],
      [420, 420, 10],
      [640, 180, 10],
      [1300, 130, 11],
      [1480, 300, 12],
      [1610, 96, 16],
      [1790, 260, 13],
      [1700, 450, 11],
      [1850, 560, 10],
      [80, 590, 11],
    ]) {
      on("stars")(
        Array.from({ length: 8 }, (_, i) => {
          const far = i % 2 ? size * 0.42 : size * 1.4
          const turn = (i / 8) * Math.PI * 2
          return [x + Math.sin(turn) * far, y - Math.cos(turn) * far]
        }).flat(),
        { colors: ["#fff3c4"], light: 1.2, unlit: 0.4, lead: 3 },
      )
    }
    on("far hills")(hills(664, 26, 2), {
      colors: ["#2c4a86", "#34548e", "#28447c"],
      light: 0.56,
      unlit: 0.3,
      cut: shards(128, 8),
      isSoft: true,
      lead: 6,
    })
    on("hills")(hills(742, 18, 5), {
      colors: ["#2f7a7e", "#348872", "#2c6a84"],
      light: 0.6,
      unlit: 0.28,
      cut: shards(112, 3),
      isSoft: true,
      lead: 7,
    })
    on("panel")(
      box(0, HOME_WORDS.top, STAGE_WIDTH, STAGE_HEIGHT - HOME_WORDS.top),
      { ...PANEL_GLASS, cut: shards(190, 5) },
    )
    on("frame")(box(-4, HOME_WORDS.top - 8, STAGE_WIDTH + 8, 16), {
      colors: ["#ffd564", "#ffc23e", "#ffe08a", "#f5ae32"],
      light: 1,
      unlit: 0.5,
      cut: strips(0, 71),
      lead: 5,
    })
  },
}
