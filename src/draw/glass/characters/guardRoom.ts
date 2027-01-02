import { bricks, fan, strips } from "../cuts"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, cells, glow, range, slab } from "./tools"

const WALL = ["#1258c4", "#1a64d0", "#0e4cb0", "#2470d8"]
const STEEL = ["#8aa8c0", "#9ab6cc", "#7c9ab4"]
const SHAFT = ["#8a5c3c", "#966644", "#7c5034"]
const GOLD = ["#e8b048", "#f0bc58", "#dca03c"]
const RIVETS = 3
const SHIELD = { x: 13, y: 6.3 }

/** The edge of the shield, from its middle, and larger by so much. */
const edge = (by: number) => {
  const side = [
    [0, -4.3],
    [1.8, -3.8],
    [3.9, -4.1],
    [4, -0.8],
    [3.2, 1.9],
    [1.7, 3.8],
    [0, 4.9],
  ]
  const whole = [
    ...side,
    ...side
      .slice(1, -1)
      .toReversed()
      .map(([x, y]) => [-x, y]),
  ]
  return cells(
    ...whole.flatMap(([x, y]) => [SHIELD.x + x * by, SHIELD.y + y * by]),
  )
}

/** A halberd and a fork, crossed behind it: these guards never missed a meal. */
const arms = (cut: Cutter) => {
  const { x, y } = SHIELD
  beam(cut, [x - 6.8, y + 7.6, x + 6, y - 4], 9, { colors: SHAFT })
  cut(
    cells(
      x + 5.2,
      y - 2.5,
      x + 4.2,
      y - 4.6,
      x + 6.3,
      y - 5.3,
      x + 6.8,
      y - 4.9,
      x + 7.6,
      y - 2.9,
      x + 6.3,
      y - 3.7,
    ),
    { colors: STEEL, light: 0.56, cut: fan(at(x + 6), at(y - 4), 7), lead: 5 },
  )
  beam(cut, [x + 6.8, y + 7.6, x - 5, y - 3.1], 9, { colors: STEEL })
  for (const aside of [-0.75, 0, 0.75]) {
    const [u, v] = [x - 5 + aside * 0.74, y - 3.1 - aside * 0.8]
    beam(cut, [u, v, u - 1.5, v - 1.4], [7, 4], { colors: STEEL, light: 0.54 })
  }
  beam(cut, [x - 5.7, y - 2.4, x - 4.3, y - 3.8], 9, { colors: STEEL })
}

const shield = (cut: Cutter) => {
  const { x, y } = SHIELD
  cut(edge(1.09), {
    colors: STEEL,
    light: 0.56,
    cut: fan(at(x), at(y), 26),
    lead: 7,
  })
  cut(edge(0.98), {
    colors: GOLD,
    light: glow(x, y, 5, 0.7, 0.95),
    unlit: 0.34,
    shines: true,
    cut: fan(at(x), at(y), 16, [at(1.7), at(3.2)]),
    lead: 6,
  })
  // Two of its four fields are of another color.
  for (const way of [-1, 1]) {
    const field =
      way < 0
        ? [0, -4.2, -1.76, -3.7, -3.8, -4, -3.9, -0.8, -3.7, 0, 0, 0]
        : [0, 0, 3.7, 0, 3.12, 1.9, 1.66, 3.7, 0, 4.75]
    cut(cells(...field.map((v, i) => v + (i % 2 ? y : x))), {
      colors: ["#8a4cc0", "#9858cc", "#7c42b0"],
      light: 0.74,
      unlit: 0.4,
      shines: true,
      cut: fan(at(x), at(y), 16, [at(1.7), at(3.2)]),
      lead: 6,
    })
  }
  for (const i of range(0, RIVETS - 1)) {
    const turn = (i / RIVETS) * Math.PI * 2
    cut(
      ellipse(at(x + Math.cos(turn) * 1.5), at(y + Math.sin(turn) * 1.5), 7),
      {
        colors: STEEL,
        light: 0.66,
        lead: 3,
      },
    )
  }
  cut(ellipse(at(x), at(y), at(1.05), at(1.05), 26), {
    colors: STEEL,
    light: 0.66,
    unlit: 0.5,
    cut: fan(at(x), at(y), 8, [at(0.4)]),
    lead: 6,
  })
}

/** Helmets on pegs, each for a head of another shape. */
const helmets = (cut: Cutter) => {
  for (const [x, y, wide, high] of [
    [23.4, 4.6, 0.95, 1.5],
    [26, 4.6, 1.25, 1.1],
    [28.6, 4.6, 0.8, 1.9],
  ]) {
    beam(cut, [x, y - high - 0.5, x, y], 4, { colors: SHAFT })
    const top = range(0, 10).flatMap((i) => {
      const turn = Math.PI * (1 + i / 10)
      return [x + Math.cos(turn) * wide, y + Math.sin(turn) * high]
    })
    cut(cells(...top, x + wide * 0.9, y + 1, x - wide * 0.9, y + 1), {
      colors: STEEL,
      light: 0.46,
      cut: strips(0, 34),
      lead: 5,
    })
    beam(cut, [x - wide * 0.6, y + 0.2, x + wide * 0.6, y + 0.2], 5, {
      colors: ["#1c2c44"],
      light: 0.3,
    })
  }
}

/** The Guard Room: a shield as high as the wall, as nobody was ever asked to lift it. */
export const guardRoom: Character = {
  hues: {
    wall: WALL,
    column: ["#4a80a8", "#568cb0"],
    niche: ["#1a58b4", "#2464c0"],
    deep: ["#12304c", "#183854"],
  },
  stone: ["#4a5470", "#54607c", "#404a64", "#5e6a88"],
  window: null,
  windowsAt: [],
  shine: { x: at(SHIELD.x), y: at(SHIELD.y) },
  sun: { x: at(8), y: -500 },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  back(cut) {
    slab(cut, [0, 0, 32, 15], {
      colors: WALL,
      light: glow(SHIELD.x, SHIELD.y, 10, 0.3, 0.52),
      unlit: 0.56,
      cut: bricks(150, 88, 5),
      inner: 2.2,
    })
    helmets(cut)
    arms(cut)
    shield(cut)
    // The supper table, which one can stand on
    for (const x of [9.6, 13.4])
      beam(cut, [x, 12.3, x, 15], 9, { colors: SHAFT })
  },
}
