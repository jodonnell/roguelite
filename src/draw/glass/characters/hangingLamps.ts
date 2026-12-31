import { bricks, fan, strips } from "../cuts"
import { arch, box, ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { ledge } from "./holding"
import { at, beam, board, cells } from "./joinery"

const STAIR = { colors: ["#6a5a86", "#74628e", "#5f527c", "#7e6a92"] }
const IRON = { colors: ["#5a4c70", "#64547c"], light: 0.44 }
const BRASS = { colors: ["#8a6a3c", "#987444", "#7c5e38"], light: 0.44 }
const ROSE = { x: at(16), y: at(5) }

/** Where each flight begins, which way it goes up, and in how many steps of 3 cells. */
const FLIGHTS = [
  { x: 28, y: 50, way: -1, count: 7 },
  { x: 4, y: 41, way: 1, count: 4 },
  { x: 4, y: 23, way: 1, count: 7 },
  { x: 28, y: 14, way: -1, count: 4 },
] as const
const LANDINGS = [
  [1, 7, 43],
  [1, 5, 36],
  [23, 31, 34],
  [26, 31, 27],
  [1, 9, 25],
  [25, 31, 16],
] as const
/** Out from under a lamp to the wall that it hangs on. */
const LAMPS = [
  [3.5, 49, -1],
  [28.5, 40, 1],
  [3.5, 31, -1],
  [28.5, 22, 1],
] as const

/** One stair of stone: whole from its first step to its last, and let into the wall. */
const flight = (
  cut: Cutter,
  { x, y, way, count }: (typeof FLIGHTS)[number],
) => {
  const step = way * 3
  const to = x + step * count
  const treads = Array.from({ length: count }, (_, i) => {
    const from = x + step * i
    return [from, y - i, from + step, y - i]
  }).flat()
  cut(cells([...treads, to, y + 0.9 - count + 1, x, y + 1.9]), {
    colors: STAIR.colors,
    light: 0.42,
    unlit: 0.72,
    cut: (px, py) =>
      Math.floor(px / 90) + (py / 60 > y + 1 - (px / 60 - x) / step ? 99 : 0),
    lead: 7,
  })
  // A carpet's worth of trim along its string
  beam(cut, [x, y + 1.75, to, y + 1.75 - count], 0.34, BRASS)
  for (let i = 0; i < count; i += 1) {
    const from = x + step * i
    const left = Math.min(from, from + step)
    board(cut, [left, y - i, 3, 0.34], { ...STAIR, light: 0.58 })
    // Its rail, for whoever came down here with a ladder on the shoulder
    for (const part of [0.75, 2.25]) {
      const post = from + way * part
      const high = 1.5 + part / 3 - 0.5
      beam(cut, [post, y - i, post, y - i - high], 0.1, IRON)
    }
  }
  beam(cut, [x + way * 0.7, y - 1.23, to - way * 0.7, y - 0.77 - count], 0.17, {
    ...BRASS,
    light: 0.46,
  })
}

/** What the lamplighter put up where the stair fell: poles on the steps below, and boards. */
const SCAFFOLD = [
  { from: 17, to: 21, boards: [36, 31], feet: [47.4, 48.6] },
  { from: 11, to: 15, boards: [28], feet: [39.2, 38.2] },
] as const
const WOOD = { colors: ["#8a6648", "#96704e", "#7c5a42"], light: 0.44 }

const scaffold = (
  cut: Cutter,
  { from, to, boards, feet }: (typeof SCAFFOLD)[number],
) => {
  const [left, right] = [from + 0.5, to - 0.5]
  const top = Math.min(...boards)
  const low = Math.min(...feet)
  for (let y = top + 0.4; y + 3.4 < low; y += 3.6) {
    beam(cut, [left, y + 3.4, right, y], 0.13, WOOD)
    beam(cut, [left, y, right, y + 3.4], 0.13, WOOD)
  }
  beam(cut, [left, feet[0], left, top - 0.7], 0.26, WOOD)
  beam(cut, [right, feet[1], right, top - 0.7], 0.26, WOOD)
  for (const y of boards) {
    board(cut, [from, y, to - from, 0.42], { ...WOOD, light: 0.58 })
    // Rope, where they are tied
    for (const x of [left, right]) {
      board(cut, [x - 0.22, y + 0.42, 0.44, 0.4], {
        colors: ["#b09a70"],
        light: 0.5,
      })
    }
  }
}

/** Where the stair broke off: stumps of its steps, and the shape of it on the wall. */
const broken = (cut: Cutter) => {
  cut(cells([16, 38.4, 17.1, 37.9, 16.6, 38.8, 17.5, 39.4, 16, 39.9]), {
    colors: STAIR.colors,
    light: 0.42,
    unlit: 0.72,
    cut: bricks(40, 30, 2),
    lead: 5,
  })
  for (const [x, y, way] of [
    [24.8, 33.9, -1],
    [9, 25.3, 1],
  ]) {
    cut(
      cells([
        x,
        y + 0.3,
        x + way * 1.1,
        y + 0.6,
        x + way * 0.7,
        y + 1.1,
        x + way * 1.4,
        y + 1.7,
        x - way * 0.6,
        y + 1.9,
      ]),
      {
        colors: STAIR.colors,
        light: 0.38,
        unlit: 0.72,
        cut: bricks(44, 30, 3),
        lead: 5,
      },
    )
  }
}

/** Windows that go up with the stair. Each has an evening of its own behind it. */
const slits = (cut: Cutter) => {
  const skies = [
    ["#8a4a7c", "#a05a78", "#7a4488"],
    ["#5a5aa8", "#4a4e9c", "#6a62b0"],
    ["#3a6aa8", "#2f5c98", "#4678b0"],
    ["#2f4f98", "#3a5aa4", "#28448a"],
  ]
  for (const [i, colors] of skies.entries()) {
    const y = 45.6 - i * 9
    for (const x of [13, 16, 19]) {
      const down = i % 2 === 0 ? (x - 16) / 3 : (16 - x) / 3
      cut(arch(at(x), at(y + down), 104, 232), {
        colors: ["#4a4270", "#524878"],
        light: 0.4,
        unlit: 0.7,
        cut: fan(at(x), at(y + down) - 170, 12),
        lead: 5,
      })
      cut(arch(at(x), at(y + down) - 14, 70, 196), {
        colors,
        light: 0.74,
        unlit: 0.36,
        shines: true,
        cut: (px, py) =>
          Math.floor((py + px * 0.3) / 44) * 2 + (px > at(x) ? 1 : 0),
        lead: 5,
      })
    }
  }
}

export const hangingLamps: Character = {
  hues: {
    wall: ["#2a2a5c", "#302e66", "#262a58", "#363068"],
    column: ["#544a80", "#4c4678"],
    niche: ["#3a3a7c", "#443c80"],
    deep: ["#1c1c44", "#22204a"],
  },
  stone: ["#3c3666", "#443c70", "#38325e", "#4c4274"],
  window: null,
  shine: ROSE,
  sun: { x: at(9), y: -420 },
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  boards: ["#9088b4", "#9c94be", "#847caa"],
  hasRoses: false,
  back(cut) {
    // The wall is round: its stones are narrower to both sides.
    const turn = (x: number) =>
      Math.asin(Math.max(-1, Math.min(1, (x - at(16)) / at(16)))) * 760
    const course = bricks(150, 84, 6)
    cut(box(0, 0, at(32), at(54)), {
      colors: ["#2c2c62", "#32306a", "#28295a", "#3a3370"],
      light: (x) => 0.52 - 0.22 * ((x - at(16)) / at(16)) ** 2,
      unlit: 0.62,
      cut: (x, y) => course(turn(x) + 2000, y),
      inner: 2.4,
    })
    slits(cut)
    // The dome, and the eye in it
    cut(ellipse(at(16), at(9.4), at(14.6), at(8.6), 48), {
      colors: ["#3a3478", "#443c86", "#34306e", "#4c428c"],
      light: 0.36,
      unlit: 0.62,
      cut: fan(ROSE.x, ROSE.y, 18, [at(3.4), at(6)]),
      lead: 6,
    })
    cut(ellipse(ROSE.x, ROSE.y, at(3), at(2.7), 36), {
      colors: ["#5a4a80"],
      light: 0.46,
      cut: fan(ROSE.x, ROSE.y, 16),
      lead: 6,
    })
    cut(ellipse(ROSE.x, ROSE.y, at(2.55), at(2.27), 36), {
      colors: ["#4a78c8", "#5a8ad4", "#3f68b8", "#7aa0dc"],
      light: 0.84,
      unlit: 0.4,
      shines: true,
      cut: fan(ROSE.x, ROSE.y, 9, [at(0.9), at(1.75)]),
      lead: 5,
    })
    // It ends just over the wall, on a ring of stone.
    cut(cells([0, 11.6, 32, 11.6, 32, 12.3, 0, 12.3]), {
      colors: STAIR.colors,
      light: 0.42,
      unlit: 0.7,
      cut: strips(0, 150),
      lead: 6,
    })
    for (const one of SCAFFOLD) scaffold(cut, one)
    broken(cut)
    for (const one of FLIGHTS) flight(cut, one)
    for (const [from, to, y] of LANDINGS) {
      board(cut, [from, y, to - from, 0.5], { ...STAIR, light: 0.52 })
      const wall = from < 16 ? 0.9 : 31.1
      const out = from < 16 ? to - 0.8 : from + 0.8
      cut(cells([wall, y + 0.5, out, y + 0.5, wall, y + 3.2]), {
        colors: STAIR.colors,
        light: 0.34,
        unlit: 0.7,
        cut: bricks(120, 60, 4),
        lead: 5.5,
      })
    }
    // The last steps are of iron: one stair, on rods from the dome.
    beam(cut, [15.6, 11, 28, 4.8], 0.3, { ...IRON, light: 0.5 })
    beam(cut, [13.4, 10.7, 16, 10.7], 0.3, { ...IRON, light: 0.5 })
    for (const [x, y] of [
      [16, 10],
      [20, 8],
      [24, 6],
    ]) {
      beam(cut, [x + 0.2, y, x + 0.2, y - 1.8], 0.2, IRON)
      beam(cut, [x + 2.2, y - 1.7, x + 2.2, y - 0.3], 0.14, IRON)
    }
    for (const [from, to, y] of [
      [9, 16, 10],
      [16, 20, 8],
      [20, 24, 6],
      [24, 28, 4],
    ]) {
      for (const x of [from + 0.4, to - 0.4]) {
        const up = 9.4 - 8.4 * Math.sqrt(1 - ((x - 16) / 14.6) ** 2)
        beam(cut, [x, y, x, Math.min(y - 0.5, up)], 0.09, IRON)
      }
      board(cut, [from, y, to - from, 0.4], { ...IRON, light: 0.58 })
    }
    for (const [x, y, way] of LAMPS) {
      const wall = way < 0 ? 0.9 : 31.1
      beam(cut, [wall, y - 2.35, x, y - 2.35], 0.16, { ...BRASS, light: 0.5 })
      beam(cut, [wall, y - 1.2, x + way, y - 2.35], 0.12, BRASS)
      beam(cut, [x, y - 2.35, x, y - 1.7], 0.08, BRASS)
    }
    beam(cut, [12.5, 1.2, 12.5, 6.3], 0.1, IRON)
    // The ladder and the can of oil, just as they were put down
    for (const x of [22.6, 24]) {
      beam(cut, [x, 52, x + 1.3, 46.4], 0.17, {
        colors: ["#7a5a4a"],
        light: 0.44,
      })
    }
    for (let i = 0; i < 6; i += 1) {
      const y = 51.2 - i * 0.85
      const x = 22.6 + (52 - y) * 0.232
      beam(cut, [x, y, x + 1.4, y], 0.13, { colors: ["#7a5a4a"], light: 0.44 })
    }
  },
  holds(cut) {
    // The scaffold is of wood, and all else of stone.
    for (const [from, to, row] of [
      [11, 15, 28],
      [17, 22, 31],
      [17, 21, 36],
    ] as const) {
      ledge(cut, [from, to, row], { colors: ["#b08258", "#bc8e64", "#a2764e"] })
    }
  },
}
