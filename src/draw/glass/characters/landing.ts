import { fan, shards, strips } from "../cuts"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, cells, glow, level, upright } from "./tools"

const LEATHER = ["#8a5c40", "#966648", "#7c523c"]
const TOE = ["#a87450", "#b4805a"]
const SOLE = ["#4a3040", "#543848"]
const WOOD = ["#54426a", "#5e4a72", "#4b3b60"]
const LIT = ["#ffd98a", "#ffc870", "#f7b860"]
/** Somebody lives in the left one. */
const WINDOW = { x: 5.2, y: 9.9 }
const byWindow = glow(WINDOW.x, WINDOW.y, 13, 0.5, 0.6)
/** So far from the wall is each heel. */
const HEEL = 1.9

/** A boot as high as a house, seen from the side. Its toe points to the other. */
const greatBoot = (cut: Cutter, way: 1 | -1) => {
  const put = (...points: number[]) =>
    cells(
      ...points.map((n, i) => (i % 2 ? n : way > 0 ? HEEL + n : 32 - HEEL - n)),
    )
  const leather = { colors: LEATHER, light: byWindow, unlit: 0.66, lead: 7 }
  // The shaft sags a little where the ankle is.
  cut(
    put(0.3, 15, 0.2, 11.8, 0.1, 7.4, 6.9, 7.4, 6.6, 9.4, 5.7, 11.4, 6.6, 15),
    { ...leather, cut: shards(190, way + 4), isSoft: true },
  )
  cut(put(4.2, 15, 5, 11.4, 6.3, 12.5, 8.6, 13.1, 10.2, 14, 10.3, 15), {
    ...leather,
    colors: TOE,
    cut: strips(way * 1.1, 130),
    isSoft: true,
  })
  cut(put(0.1, 16, 0.2, 14.9, 10.2, 14.9, 10, 15.6, 4.8, 15.6, 4, 16), {
    colors: SOLE,
    light: 0.42,
    unlit: 0.7,
    cut: upright(120),
    lead: 6,
  })
  // What it is buckled with
  for (const y of [8.1, 11.7]) {
    cut(put(0.5, y, 6.1, y + 0.3, 6.1, y + 0.62, 0.5, y + 0.32), {
      colors: TOE,
      light: 0.46,
      unlit: 0.66,
      cut: upright(70),
      lead: 4,
    })
  }
}

/** They were all in a hurry, but each pair stands straight. */
const pairs = (cut: Cutter, from: number, foot: number, seed: number) => {
  const all = [
    ["#4a80a0", "#427494"],
    ["#8a6aa8", "#7a5c98"],
    ["#5a9a8c", "#4a887c"],
    ["#b07a54", "#a06c4a"],
  ]
  for (let i = 0; i < 3; i += 1) {
    const colors = all[(i + seed) % all.length]
    const size = 0.62 + ((i * 2 + seed) % 3) * 0.16
    for (const back of [0.24, 0]) {
      const x = from + i * 1.75 + back
      cut(
        cells(
          x,
          foot,
          x + 0.05,
          foot - size * 1.7,
          x + size * 0.6,
          foot - size * 1.55,
          x + size * 0.62,
          foot - size * 0.7,
          x + size * 1.15,
          foot - size * 0.4,
          x + size * 1.2,
          foot,
        ),
        { colors, light: back ? 0.38 : 0.54, unlit: 0.66, lead: 4 },
      )
    }
  }
}

/** Two great boots on a landing, a window between them, and a light in one of them. */
export const landing: Character = {
  hues: {
    wall: ["#2c3466", "#333a6e", "#283060", "#3b3f74"],
    column: ["#4a5088", "#545a92"],
    niche: ["#3a4478", "#444e84"],
    deep: ["#1f2650", "#242b58"],
  },
  stone: ["#2c2a50", "#343058", "#28284c", "#3a345c"],
  isEven: true,
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  hasRoses: false,
  back(cut) {
    greatBoot(cut, 1)
    greatBoot(cut, -1)
    const { x, y } = WINDOW
    cut(ellipse(at(x), at(y), at(1.05), at(1.05), 28), {
      colors: WOOD,
      light: 0.5,
      cut: fan(at(x), at(y), 12),
      lead: 5,
    })
    cut(ellipse(at(x), at(y), at(0.8), at(0.8), 24), {
      colors: LIT,
      light: 0.9,
      unlit: 0.5,
      shines: true,
      cut: fan(at(x), at(y), 4),
      lead: 5,
    })
    // All that is high up hangs on ropes.
    for (const rope of [
      [10.3, 0.9, 10.3, 10.1],
      [21.7, 0.9, 21.7, 10.1],
      [13.7, 4.2, 13.7, 10.1],
      [18.3, 4.2, 18.3, 10.1],
    ])
      beam(cut, rope, 5, { colors: WOOD, light: 0.42, cut: level(50) })
    pairs(cut, 12.4, 4, 0)
  },
}
