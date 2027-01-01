import { fan, shards, strips } from "../cuts"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import type { Character } from "./character"
import { at, beam, cells, glow, level, slab, upright } from "./tools"

const LEATHER = ["#8a5c40", "#966648", "#7c523c"]
const TOE = ["#a87450", "#b4805a"]
const SOLE = ["#4a3040", "#543848"]
const WOOD = ["#54426a", "#5e4a72", "#4b3b60"]
const LIT = ["#ffd98a", "#ffc870", "#f7b860"]
/** Somebody lives in the left one. */
const WINDOW = { x: 12.6, y: 7.2 }
const byWindow = glow(WINDOW.x, WINDOW.y, 13, 0.4, 0.58)
/** Between the two heels. Each boot is the other one in a mirror. */
const MIDDLE = 15

/** A boot as high as a house, seen from the side. Its toe points away from the other. */
const greatBoot = (cut: Cutter, way: 1 | -1) => {
  const put = (...points: number[]) =>
    cells(...points.map((n, i) => (i % 2 ? n : MIDDLE + way * n)))
  const leather = { colors: LEATHER, light: byWindow, unlit: 0.66, lead: 7 }
  // The shaft sags a little where the ankle is.
  cut(
    put(
      0.3,
      15,
      0.2,
      10.8,
      0.6,
      4.5,
      5.2,
      4.5,
      5.6,
      8,
      5.1,
      10.6,
      6.2,
      13,
      6,
      15,
    ),
    {
      ...leather,
      cut: shards(190, way + 4),
      isSoft: true,
    },
  )
  cut(put(4.8, 15, 5, 12.2, 7.4, 13.3, 9.6, 13.4, 11, 14.2, 11.1, 15), {
    ...leather,
    colors: TOE,
    cut: strips(way * 1.1, 130),
    isSoft: true,
  })
  cut(put(0.1, 16, 0.2, 14.9, 11.2, 14.9, 11, 15.6, 5, 15.6, 4.2, 16), {
    colors: SOLE,
    light: 0.42,
    unlit: 0.7,
    cut: upright(120),
    lead: 6,
  })
  // What the strap and the rim are sewn on with
  for (const y of [5.3, 9.3, 11.4]) {
    cut(put(0.5, y, 5.4, y + 0.3, 5.4, y + 0.62, 0.5, y + 0.32), {
      colors: TOE,
      light: 0.46,
      unlit: 0.66,
      cut: upright(70),
      lead: 4,
    })
  }
  // A loop to pull it on by
  cut(
    put(
      0.5,
      4.5,
      0.7,
      3.2,
      1.4,
      2.9,
      2,
      3.3,
      2.1,
      4.5,
      1.7,
      4.5,
      1.4,
      3.6,
      1,
      4.5,
    ),
    {
      colors: TOE,
      light: 0.4,
      lead: 5,
    },
  )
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

/** Two great boots on a landing, and a light in one of them. */
export const landing: Character = {
  hues: {
    wall: ["#2c3466", "#333a6e", "#283060", "#3b3f74"],
    column: ["#4a5088", "#545a92"],
    niche: ["#3a4478", "#444e84"],
    deep: ["#1f2650", "#242b58"],
  },
  stone: ["#2c2a50", "#343058", "#28284c", "#3a345c"],
  window: null,
  hasNave: false,
  hasLamps: false,
  hasSlabs: false,
  hasRoses: false,
  shine: { x: at(WINDOW.x), y: at(WINDOW.y) },
  sun: { x: at(16), y: -420 },
  back(cut) {
    slab(cut, [1, 1, 31, 16], {
      colors: ["#2e3668", "#353d72", "#2a3262", "#3c4278"],
      light: glow(13, 8, 20, 0.2, 0.3),
      unlit: 0.62,
      cut: shards(230, 12),
    })
    greatBoot(cut, 1)
    greatBoot(cut, -1)
    // Its window, with a cross in it, and a door at the heel
    const { x, y } = WINDOW
    cut(ellipse(at(x), at(y), at(1.15), at(1.15), 28), {
      colors: WOOD,
      light: 0.5,
      cut: fan(at(x), at(y), 12),
      lead: 5,
    })
    cut(ellipse(at(x), at(y), at(0.88), at(0.88), 24), {
      colors: LIT,
      light: 0.9,
      unlit: 0.5,
      shines: true,
      cut: fan(at(x), at(y), 4),
      lead: 5,
    })
    cut(
      cells(11.3, 15, 11.3, 13.4, 11.9, 12.7, 12.7, 12.7, 13.3, 13.4, 13.3, 15),
      {
        colors: WOOD,
        light: 0.5,
        cut: level(64),
        lead: 5,
      },
    )
    cut(ellipse(at(12.3), at(13.5), at(0.34), at(0.34), 14), {
      colors: LIT,
      light: 0.86,
      unlit: 0.5,
      shines: true,
      lead: 4,
    })
    // The shelves for everybody else's
    for (const [from, to, seed] of [
      [2, 9, 0],
      [22, 29, 2],
    ]) {
      for (const post of [from + 0.8, to - 0.8]) {
        beam(cut, [post, 7.3, post, 8.6], 8, { colors: WOOD, light: 0.34 })
      }
      pairs(cut, seed ? 22.6 : 4.3, 7, seed)
    }
  },
}
