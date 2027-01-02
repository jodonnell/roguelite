import { bricks, fan, shards } from "../cuts"
import { arch, ellipse, lancet } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import {
  at,
  beam,
  cells,
  glow,
  level,
  range,
  slab,
  UNDER_LIP,
  upright,
} from "./tools"

const OAK = ["#5e4a40", "#685246", "#523f38"]
const TIN = ["#7c88a4", "#8894ae", "#707c98"]
const ROSE = { x: 39.5, y: 6 }
const byRose = glow(ROSE.x, ROSE.y, 17, 0.24, 0.56)

/** A tall window with one long note in it. */
const note = (
  cut: Cutter,
  x: number,
  foot: number,
  high: number,
  i: number,
) => {
  cut(lancet(at(x), at(foot), at(4), at(high)), {
    colors: OAK,
    light: 0.5,
    cut: level(86),
    lead: 6,
  })
  cut(lancet(at(x), at(foot - 0.35), at(3.3), at(high - 0.9)), {
    colors: [
      ["#5a9ca0", "#68aaa8", "#4e8c98"],
      ["#8a6cb8", "#9a7cc4", "#7a60aa"],
    ][i % 2],
    light: 0.72,
    unlit: 0.42,
    shines: true,
    cut: shards(92, i + 3),
    lead: 5,
  })
  const gold = {
    colors: ["#ffd98a", "#ffcf74"],
    light: 1,
    unlit: 0.5,
    shines: true,
    lead: 5,
  }
  beam(cut, [x + 0.5, foot - 1.9, x + 0.5, foot - high * 0.62], 6, gold)
  cut(ellipse(at(x + 0.02), at(foot - 1.8), 34, 25), gold)
}

/** Each of the choir, asleep or lost, in a stall of its own. */
const singer = (cut: Cutter, x: number, i: number) => {
  slab(cut, [x - 1.1, 12.1, x + 1.1, 16], {
    colors: ["#2e2a42", "#34304a"],
    light: 0.4,
    cut: level(70),
  })
  const robe = [
    ["#4e6c8c", "#587696"],
    ["#6e5a8c", "#786496"],
    ["#4c7a70", "#56847a"],
  ][i % 3]
  cut(
    cells(x - 0.85, 16, x - 0.6, 14.3, x, 13.9, x + 0.6, 14.3, x + 0.85, 16),
    {
      colors: robe,
      light: 0.46,
      cut: upright(26),
      lead: 4,
    },
  )
  const tilt = [-0.12, 0.1, 0, 0.14][i % 4]
  cut(ellipse(at(x + tilt), at(13.4), 32, 34), {
    colors: [["#a8907c"], ["#8f9c84"], ["#a08aa4"]][(i * 2) % 3],
    light: 0.52,
    lead: 4,
  })
  for (const side of [-1, 1]) {
    beam(
      cut,
      [x + tilt + side * 0.32, 13.34, x + tilt + side * 0.12, 13.36],
      2.4,
      { colors: ["#211b2e"], light: 0.3, lead: 1.4 },
    )
  }
  // Their mouths have been open for a hundred years.
  cut(ellipse(at(x + tilt), at(13.68), 7, i % 2 ? 9 : 5, 12), {
    colors: ["#211b2e"],
    light: 0.3,
    lead: 2,
  })
  for (const side of [-1, 1]) {
    slab(cut, [x + side * 1.2 - 0.14, 12, x + side * 1.2 + 0.14, 16], {
      colors: OAK,
      light: 0.46,
    })
  }
}

/** The Choir That Forgot Its Song: low porch, high chapel, and nobody sings. */
export const lostSong: Character = {
  hues: {
    wall: ["#38385c", "#404066", "#323254", "#4a486c"],
    column: ["#5a5a7c", "#646486"],
    niche: ["#42446a", "#4c4e74"],
    deep: ["#22223c", "#282844"],
  },
  stone: ["#35304c", "#3d3756", "#2e2a44", "#473f5c"],
  window: null,
  windowsAt: [{ x: 18, y: 13 }],
  shine: { x: at(ROSE.x), y: at(ROSE.y) },
  sun: { x: at(ROSE.x), y: -260 },
  hasNave: false,
  hasSlabs: false,
  hasRoses: false,
  back(cut) {
    slab(cut, [0, 0, 64, 16], {
      colors: ["#3e4068", "#464872", "#383a5e", "#50507a"],
      light: byRose,
      unlit: 0.62,
      cut: bricks(136, 74, 6),
      inner: 2.4,
    })
    note(cut, 24.2, 12, 5.4, 0)
    note(cut, 29.6, 12, 8.6, 1)
    note(cut, 49.4, 12, 8.6, 0)
    note(cut, 57.4, 12, 5.6, 1)
    // The wall behind the four signs, with rays that lead nowhere
    cut(ellipse(at(ROSE.x), at(ROSE.y), at(4.6)), {
      colors: OAK,
      light: 0.5,
      cut: fan(at(ROSE.x), at(ROSE.y), 20),
      lead: 7,
    })
    cut(ellipse(at(ROSE.x), at(ROSE.y), at(4.1)), {
      colors: ["#4e5f9c", "#5a6caa", "#6a7cb6", "#7a6cae"],
      light: glow(ROSE.x, ROSE.y, 5, 0.5, 0.8),
      unlit: 0.42,
      shines: true,
      cut: fan(at(ROSE.x), at(ROSE.y), 12, [at(1.4), at(2.8)]),
      lead: 5,
    })
    range(0, 11).forEach((i) => {
      const x = 22.6 + i * 2.55
      if (x < 41 || x > 48) singer(cut, x, i)
    })
    range(0, 3).forEach((i) => singer(cut, 51.6 + i * 2.6, i + 5))

    // The organ loft, and the stairs to it. The pipes lean on each other.
    range(0, 9).forEach((i) => {
      const x = 41.5 + i * 0.62
      const high = 1.3 + Math.abs(i - 4.2) * 0.32
      cut(
        cells(
          x,
          10,
          x,
          10 - high,
          x + 0.28,
          9.7 - high,
          x + 0.56,
          10 - high,
          x + 0.56,
          10,
        ),
        {
          colors: TIN,
          light: 0.5,
          cut: level(100),
          lead: 4,
        },
      )
    })
    slab(cut, [41.2, 10, 47.8, 11], {
      colors: OAK,
      light: 0.54,
      cut: upright(66),
    })
    for (const x of [41.7, 47.3]) {
      beam(cut, [x, 11, x, 16], 13, { colors: OAK, cut: level(100) })
    }
    cut(arch(at(44.5), at(16), at(3.6), at(3.6)), {
      colors: ["#262238"],
      light: 0.32,
      cut: shards(80, 6),
      lead: 5,
    })
    for (const [left, right] of [
      [21, 26],
      [38, 41.4],
    ]) {
      slab(cut, [left, 13, right, 13.8], {
        colors: OAK,
        light: 0.54,
        cut: upright(64),
      })
      slab(cut, [left + 0.3, 13.8, right - 0.3, 16], {
        colors: OAK,
        light: 0.44,
        cut: upright(50),
        inner: 2.4,
      })
    }
    // In the porch: pegs with hats, and shoes that nobody came back for
    slab(cut, [3, 11.2, 16, 11.6], { colors: OAK, cut: upright(110) })
    for (const [i, x] of range(4, 15, 2.2).entries()) {
      beam(cut, [x, 11.6, x, 12.1], 4, { colors: OAK, lead: 3 })
      cut(
        cells(
          x - 0.7,
          12.9,
          x - 0.4,
          12.6,
          x - 0.3,
          12,
          x + 0.3,
          12,
          x + 0.4,
          12.6,
          x + 0.7,
          12.9,
        ),
        {
          colors: [["#5c7690"], ["#8a7448"], ["#74608e"]][i % 3],
          light: 0.48,
          lead: 4,
        },
      )
    }
  },
  front(cut) {
    for (const x of range(21, 60, 3)) {
      cut(ellipse(at(x), at(16.7), 20, 14), {
        colors: ["#5a5684", "#64608e"],
        light: 0.44,
        lead: 3.4,
      })
    }
    slab(cut, [20, 16 + UNDER_LIP, 62, 16.36], {
      colors: OAK,
      light: 0.4,
      cut: upright(150),
    })
  },
}
