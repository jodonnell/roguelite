import { bricks, fan, shards, strips } from "../cuts"
import { arch, box, ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, board, cells, waking } from "./joinery"

/** The one half is scrubbed and labeled, and the other is as it comes. */
const NEAT = { colors: ["#3c9cc8", "#48a8d4", "#3290bc"] }
const LOOSE = { colors: ["#b0489c", "#bc54a8", "#a23e90"] }
const LABEL = ["#fff0c4"]
const JAMS = ["#8c50f0", "#f08c34", "#38b45c", "#e8508c", "#f4c444"]

/** How high the ceiling is at a place, as the picture of the room has it. */
const PIER = [14, 18] as const

const jar = (
  cut: Cutter,
  [x, foot]: readonly [number, number],
  big: number,
  color: string,
  lean = 0,
) => {
  const point = (u: number, v: number) => [
    x + (u + v * lean) * big,
    foot - (v - u * lean) * big,
  ]
  cut(
    cells(
      [
        point(-0.42, 0),
        point(-0.48, 0.7),
        point(-0.3, 0.95),
        point(0.3, 0.95),
        point(0.48, 0.7),
        point(0.42, 0),
      ].flat(),
    ),
    {
      colors: [color],
      light: 0.44,
      unlit: 0.62,
      cut: (_, y) => (y > at(foot - 0.34 * big) ? 0 : 1),
      lead: 4.4,
    },
  )
  cut(
    cells(
      [
        point(-0.36, 0.95),
        point(-0.36, 1.16),
        point(0.36, 1.16),
        point(0.36, 0.95),
      ].flat(),
    ),
    { colors: LABEL, light: 0.42, unlit: 0.62, lead: 4 },
  )
}

const window = (cut: Cutter) => {
  cut(arch(at(3.7), at(9.6), at(3.9), at(5.9)), {
    colors: NEAT.colors,
    light: 0.5,
    cut: fan(at(3.7), at(5.6), 22),
    lead: 6,
  })
  // Each pane as large as the last: she measured them.
  cut(arch(at(3.7), at(9.3), at(3.3), at(5.3)), {
    colors: ["#74e0f4", "#8ceafc", "#5cd0ec", "#a8f4f4"],
    light: 0.72,
    unlit: 0.4,
    shines: true,
    cut: (x, y) => Math.floor(x / 49.5) * 50 + Math.floor(y / 53),
    lead: 5,
    inner: 3.4,
  })
}

/** Hers was round, until it slipped. It is held by a spoon. */
const slippedWindow = (cut: Cutter) => {
  const [x, y] = [at(23.6), at(6.6)]
  cut(ellipse(x, y, at(1.95), at(1.8), 30), {
    colors: LOOSE.colors,
    light: 0.52,
    cut: fan(x, y, 13),
    lead: 6,
  })
  cut(ellipse(x + 5, y + 7, at(1.6), at(1.46), 30), {
    colors: ["#ffa83c", "#fc8c4c", "#ffc450", "#f47c74"],
    light: 0.76,
    unlit: 0.38,
    shines: true,
    cut: shards(62, 7),
    lead: 5,
    inner: 3.2,
  })
  beam(cut, [21.7, 8.7, 23, 7.9], 0.16, { colors: ["#dcc4f8"], light: 0.5 })
}

const tidyHalf = (cut: Cutter) => {
  cut(box(0, 0, at(16), at(16)), {
    colors: ["#1c78a8", "#2084b4", "#186c9c"],
    light: 0.4,
    unlit: 0.62,
    cut: strips(0, 60),
    inner: 2.6,
  })
  window(cut)
  // Two shelves, with everything on them by its size and with a label
  for (const [from, to, y] of [
    [1, 7, 10],
    [1, 7, 7],
  ]) {
    board(cut, [from, y, to - from, 0.4], { ...NEAT, light: 0.52 })
    for (const x of [from + 0.4, to - 0.7]) {
      cut(cells([x, y + 0.4, x + 0.3, y + 0.4, x + 0.3, y + 1.1, x, y + 1.1]), {
        ...NEAT,
        light: 0.4,
        lead: 4.5,
      })
    }
  }
  for (let i = 0; i < 6; i += 1) {
    jar(cut, [8.1 + i * 0.95, 13], 0.66 + i * 0.07, JAMS[1 + (i % 2) * 2])
  }
  // A plate rail, and the plates of it, under the hatch
  board(cut, [6, 4, 5, 0.4], { ...NEAT, light: 0.52 })
  for (let i = 0; i < 2; i += 1) {
    const x = at(6.8 + i * 1.25)
    cut(ellipse(x, at(5.15), at(0.56), at(0.56), 20), {
      colors: ["#a8d8ff", "#bce4ff"],
      light: 0.44,
      unlit: 0.62,
      cut: fan(x, at(5.15), 8, [at(0.26)]),
      lead: 4.4,
      inner: 2,
    })
    beam(cut, [6.8 + i * 1.25, 4.2, 6.8 + i * 1.25, 4.7], 0.08, NEAT)
  }
  // The counter, down to the floor
  board(cut, [3, 13.3, 8, 2.7], { colors: ["#1c5c84"], light: 0.4 })
  for (let i = 0; i < 4; i += 1) {
    board(cut, [3.2 + i * 1.95, 13.7, 1.75, 2.1], { ...NEAT, light: 0.42 })
    cut(ellipse(at(4.65 + i * 1.95), at(14.6), 7, 7, 10), {
      colors: ["#c8a04c"],
      light: 0.56,
      lead: 3,
    })
  }
  board(cut, [2.8, 13, 8.4, 0.42], { ...NEAT, light: 0.54 })
}

const sack = (cut: Cutter, x: number, foot: number, big: number) =>
  cut(
    cells([
      x - 0.8 * big,
      foot,
      x - 0.95 * big,
      foot - 0.8 * big,
      x - 0.4 * big,
      foot - 1.6 * big,
      x - 0.55 * big,
      foot - 2 * big,
      x + 0.5 * big,
      foot - 2.05 * big,
      x + 0.3 * big,
      foot - 1.6 * big,
      x + 0.9 * big,
      foot - 0.7 * big,
      x + 0.8 * big,
      foot,
    ]),
    {
      colors: ["#d08c58", "#dc9864", "#c27e4c"],
      light: 0.44,
      unlit: 0.62,
      isSoft: true,
      cut: shards(58, Math.round(x)),
      lead: 5.5,
    },
  )

const looseHalf = (cut: Cutter) => {
  cut(box(at(16), 0, at(16), at(16)), {
    colors: ["#8c2880", "#98308c", "#7e2074", "#a43c88"],
    light: 0.4,
    unlit: 0.62,
    cut: shards(96, 4),
    inner: 2.6,
  })
  slippedWindow(cut)
  // What she hung up, wherever there was a nail
  for (const [x, long, color] of [
    [19.2, 1.4, "#f07860"],
    [20.4, 2.2, "#f09c4c"],
    [27.4, 1, "#f07860"],
  ] as const) {
    const top = 4.7 - Math.max(0, x - 18) * 0.5
    beam(cut, [x, top, x + 0.06, top + long], 0.08, LOOSE)
    cut(
      cells([
        x - 0.1,
        top + long,
        x + 0.24,
        top + long,
        x + 0.62,
        top + long + 1.1,
        x + 0.1,
        top + long + 1.7,
        x - 0.42,
        top + long + 1.1,
      ]),
      {
        colors: [color],
        light: 0.44,
        unlit: 0.62,
        isSoft: true,
        cut: strips(Math.PI / 2 + 0.4, 28),
        lead: 5,
      },
    )
  }
  // Under her door: a heap that nobody may touch
  sack(cut, 26.2, 16, 1.15)
  jar(cut, [27, 10], 0.8, JAMS[3], 0.16)
  sack(cut, 23.9, 16, 0.8)
  // Shelves on a prop that is a ladle, and on books
  beam(cut, [26.7, 15.9, 27.2, 10.2], 0.2, { colors: ["#b8a880"], light: 0.46 })
  board(cut, [26, 10, 5, 0.4], { ...LOOSE, light: 0.52 })
  // The way out, which one also jumps up through.
  board(cut, [26, 7, 5, 0.42], { ...LOOSE, light: 0.52 })
  jar(cut, [29.9, 10], 1.1, JAMS[4], -0.12)
  for (const [i, y] of [16, 15.6, 15.2].entries()) {
    board(cut, [28.05 + i * 0.12, y - 0.4, 1.9 - i * 0.2, 0.38], {
      colors: [JAMS[(i * 2 + 1) % 5]],
      light: 0.42,
    })
  }
  jar(cut, [27.1, 16], 1, JAMS[0], 0.2)
}

export const splitPantry: Character = {
  hues: {
    wall: ["#1c78a8", "#2084b4"],
    column: ["#4c98c0"],
    niche: ["#1c6890"],
    deep: ["#103c5c"],
  },
  stone: ["#54388c", "#604298", "#482e7c", "#6c4ca4"],
  stoneCut: bricks(120, 60, 5),
  window: null,
  shine: { x: at(3.7), y: at(7) },
  sun: { x: at(3), y: -380 },
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  hasRoses: false,
  back: waking((cut) => {
    tidyHalf(cut)
    looseHalf(cut)
    // The line between them, in chalk
    for (let i = 0; i < 4; i += 1) {
      board(cut, [15.92, 13.2 + i * 0.75, 0.16, 0.42], {
        colors: ["#d8d0c0"],
        light: 0.6,
      })
    }
  }),
  front: waking((cut) => {
    // Whose it is, on each side of the wall: a T of brass, and a scrawl
    for (const [i, x] of [PIER[0] + 1, PIER[1] - 1].entries()) {
      cut(ellipse(at(x), at(6.4), at(0.66), at(0.66), 20), {
        colors: i ? ["#a8609a"] : ["#3f8a94"],
        light: 0.5,
        unlit: 0.66,
        cut: i ? shards(26, 3) : fan(at(x), at(6.4), 8, [at(0.3)]),
        lead: 5,
      })
    }
  }),
}
