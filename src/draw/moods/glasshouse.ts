import { fan, strips } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import type { Cutter } from "@/src/draw/glass/sheet"
import type { Mood } from "./mood"
import { cloud, fillSky, ridge, tower } from "./shapes"

const SUN = { x: 1240, y: 420 }
const LEAF = ["#3a9a70", "#2f8a6c", "#52ac78", "#2a7a68"]

/** A fern as high as a house. */
const fern = (cut: Cutter, x: number, y: number, size: number, way: number) => {
  const spine: number[] = []
  for (let i = 0; i <= 8; i += 1) {
    const part = i / 8
    spine.push(
      x + way * size * 0.75 * part ** 1.9,
      y - size * Math.sin(part * 1.75),
    )
  }
  for (let i = 2; i < 9; i += 1) {
    const px = spine[i * 2]
    const py = spine[i * 2 + 1]
    const long = size * 0.42 * (1.15 - i / 9)
    for (const side of [-1, 1]) {
      const tip = [px + side * long, py + long * 0.5 - i * 3]
      cut(
        [
          px,
          py - 12,
          px + side * long * 0.5,
          py - long * 0.12 - 12,
          ...tip,
          px + side * long * 0.45,
          py + long * 0.36,
          px,
          py + 14,
        ],
        { colors: LEAF, light: 0.6, isSoft: true, lead: 4 },
      )
    }
  }
  cut(limb(spine, [12, 11, 10, 9, 8, 7, 6, 5, 4]), {
    colors: ["#7ab870"],
    light: 0.62,
    lead: 3.6,
  })
}

/**
 * The gardeners left, and the garden didn't mind. Early morning, wet and green,
 * with a sun like a peeled lychee.
 */
export const glasshouse: Mood = {
  wall: ["#16483e", "#1b5446", "#1a4048", "#235c46", "#164a4a"],
  column: ["#38806a", "#42906c", "#2f7468", "#5a9a72"],
  niche: ["#2a7a5c", "#358a64", "#2a6c66", "#4c9464"],
  deep: ["#10342f", "#143c36"],
  stone: ["#1b3a34", "#22443a", "#193038", "#2a4a38"],
  rim: ["#6aa884", "#5a9c84", "#7eb47c"],
  deck: ["#4a8a4c", "#5a9c54", "#3c7a4c"],
  prop: ["#2f6a54", "#38765a", "#285c50"],
  trinket: ["#58a088", "#8ab068", "#4a8a98", "#a0a868"],
  way: ["#8ac8a0", "#7abc9c", "#9cd0a0"],
  light: 0.27,
  outline: "round",
  nave: "trellis",
  edge: "roots",
  furniture: ["urn", "statue", "urn", "stairs"],
  weather: "drizzle",
  sky(cut) {
    fillSky(
      cut,
      ["#7cc0a0", "#8accac", "#6cb09c", "#9cd4b0", "#74b8ac"],
      { ...SUN, glow: 0.34 },
      230,
    )
    cut(ellipse(SUN.x, SUN.y, 150, 150, 40), {
      colors: ["#f4f8d8", "#e8f4d0", "#fbfbe4"],
      light: 0.98,
      cut: fan(SUN.x - 60, SUN.y - 40, 9, [90]),
    })
    for (const [x, y, size] of [
      [500, 560, 230],
      [1660, 610, 250],
      [2240, 480, 200],
      [1060, 700, 210],
    ]) {
      cloud(cut, x, y, size, ["#a8d8bc", "#98ccb4", "#b4dcc0"], 0.58)
    }
  },
  land(cut) {
    ridge(
      cut,
      [800, 730, 790, 700, 760, 720, 800, 740, 770],
      ["#5aa08a", "#66ac90"],
      0.55,
      180,
    )
    for (const [x, width, height, roof] of [
      [620, 120, 330, "onion"],
      [820, 78, 230, "onion"],
      [1820, 140, 400, "onion"],
      [2020, 84, 250, "onion"],
    ] as const) {
      tower(cut, {
        x,
        y: 960,
        width,
        height,
        roof,
        wall: ["#4a8a78", "#549480"],
        tile: ["#7ab89a", "#6aac94", "#8ac49c"],
        light: 0.55,
      })
    }
    ridge(
      cut,
      [920, 870, 930, 880, 910, 860, 930],
      ["#2f7c66", "#38886a", "#2a6e62"],
      0.55,
    )
    for (const [x, size, way] of [
      [180, 420, 1],
      [420, 300, -1],
      [1010, 360, 1],
      [1420, 440, -1],
      [1560, 300, 1],
      [2280, 400, -1],
      [2420, 330, 1],
    ]) {
      fern(cut, x, 1020, size, way)
    }
    // A cane bends under a drop that is much too heavy.
    for (const x of [760, 1890]) {
      cut(
        limb([x, 1040, x + 10, 800, x + 60, 640, x + 150, 610], [13, 11, 8, 5]),
        {
          colors: LEAF,
          light: 0.5,
          cut: strips(Math.PI / 2, 70),
        },
      )
      cut(ellipse(x + 156, 666, 40, 54, 18), {
        colors: ["#c8f0e0", "#b4e4d8"],
        light: 0.85,
        cut: fan(x + 140, 640, 5),
      })
    }
    ridge(
      cut,
      [1040, 1000, 1050, 1010, 1040, 990, 1040],
      ["#1f5a4e", "#246454"],
      0.5,
    )
  },
}
