import { fan, shards, strips } from "@/src/draw/glass/cuts"
import { scatter } from "@/src/draw/glass/noise"
import { box, limb, type Points } from "@/src/draw/glass/shapes"
import { FAR, type Mood } from "./mood"
import { ridge } from "./shapes"

const hexagon = (x: number, y: number, size: number): Points =>
  Array.from({ length: 6 }, (_, i) => {
    const turn = (i / 6) * Math.PI * 2
    return [x + Math.cos(turn) * size, y + Math.sin(turn) * size]
  }).flat()

const CAP = ["#3fb0a4", "#58c0ac", "#2f9c98"]

/**
 * Under the castle the bees dug on until they came out in a cave with a sky of
 * its own. No sun has been here: what is light glows. Olive and wax, with teal.
 */
export const honeydeep: Mood = {
  wall: ["#3a3c1a", "#44441e", "#30381e", "#4c4a20", "#363e24"],
  column: ["#6c6a30", "#787236", "#5e6434", "#807a40"],
  niche: ["#5c5e26", "#6a662a", "#4c5c34", "#726c2e"],
  deep: ["#262a14", "#2e3018"],
  stone: ["#2c2e1a", "#35341d", "#262c1e", "#3c3a20"],
  rim: ["#949050", "#888a50", "#a09a58"],
  deck: ["#4a7a70", "#58887a", "#406c68"],
  prop: ["#585828", "#64602c", "#4c5028"],
  trinket: ["#4c9088", "#a09448", "#6a9c78", "#88803c"],
  way: ["#58b8a8", "#68c4b0", "#4caca4"],
  light: 0.27,
  outline: "round",
  nave: "combs",
  edge: "drips",
  furniture: ["barrels", "urn", "candles", "barrels"],
  weather: "glowworms",
  sky(cut) {
    cut(box(0, 0, FAR.width, FAR.height), {
      colors: ["#2c4038", "#34483a", "#283a3a", "#3c4c34"],
      light: (_, y) => 0.36 + 0.26 * (y / FAR.height),
      cut: shards(190, 4),
      inner: 3,
    })
    // Lights hang in the dark, as cells of a comb.
    for (let i = 0; i < 34; i += 1) {
      const x = scatter(i, 11) * FAR.width
      const y = 120 + scatter(i, 13) * 720
      const size = 16 + scatter(i, 17) * 34
      cut(hexagon(x, y, size * 1.5), {
        colors: ["#5a5a2a", "#6a6430"],
        light: 0.5,
        lead: 4,
      })
      cut(hexagon(x, y, size), {
        colors: ["#e8c458", "#d8b048", "#f0d478"],
        light: 0.6 + scatter(i, 19) * 0.3,
        cut: fan(x, y, 3),
        inner: 2.4,
        lead: 4,
      })
    }
  },
  land(cut) {
    ridge(
      cut,
      [900, 800, 880, 760, 860, 790, 900, 780, 870],
      ["#4a5a34", "#546238"],
      0.5,
      170,
    )
    // Stone drips from above, and wax grows toward it.
    for (let i = 0; i < 17; i += 1) {
      const x = 60 + i * 154 + scatter(i, 21) * 60
      const long = 170 + scatter(i, 23) * 380
      const wide = 34 + scatter(i, 25) * 42
      cut(
        [
          x - wide,
          -20,
          x + wide,
          -20,
          x + wide * 0.32,
          long * 0.6,
          x + 5,
          long,
          x - wide * 0.36,
          long * 0.55,
        ],
        {
          colors: ["#4c4c28", "#565430", "#42482c"],
          light: 0.5,
          cut: strips(1.4, 60),
        },
      )
    }
    // Toadstools light the way for nobody.
    for (const [x, y, size] of [
      [330, 980, 170],
      [560, 1000, 100],
      [1010, 1000, 130],
      [1500, 970, 200],
      [1760, 1000, 110],
      [2240, 985, 160],
    ]) {
      cut(
        limb(
          [x, y + 60, x + 14, y - size * 0.7, x, y - size * 1.5],
          [size * 0.17, size * 0.12, size * 0.11],
        ),
        {
          colors: ["#a8b88c", "#98ac84"],
          light: 0.58,
          cut: strips(Math.PI / 2, 60),
        },
      )
      const top = y - size * 1.5
      cut(
        [
          x - size,
          top + 14,
          x - size * 0.8,
          top - size * 0.45,
          x - size * 0.2,
          top - size * 0.85,
          x + size * 0.5,
          top - size * 0.66,
          x + size * 0.95,
          top - size * 0.1,
          x + size,
          top + 16,
          x,
          top - 10,
        ],
        {
          colors: CAP,
          light: 0.8,
          cut: fan(x, top + size * 0.5, 11, [size * 0.9]),
          isSoft: true,
        },
      )
    }
    ridge(
      cut,
      [1010, 960, 1020, 980, 1000, 950, 1010],
      ["#35401f", "#3e4824"],
      0.5,
    )
  },
}
