import { fan, shards, strips } from "@/src/draw/glass/cuts"
import { limb } from "@/src/draw/glass/shapes"
import { FAR, type Mood } from "./mood"
import { cloud, fillSky, ridge, tower, viaduct } from "./shapes"

const EYE = { x: 1280, y: 360 }
const HOUSE = ["#4c2a58", "#583064", "#42264e"]

/**
 * Where the great bell cracked, the sky did too. A storm turns around the last
 * tower and never gets any farther. Violet plum, with light as cold as mint.
 */
export const tempest: Mood = {
  wall: ["#372454", "#422b63", "#302352", "#4a3063", "#332349"],
  column: ["#644e93", "#705797", "#57488a", "#71679c"],
  niche: ["#4d397b", "#5a4286", "#43377b", "#644b8a"],
  deep: ["#24193a", "#2b1e43"],
  stone: ["#292141", "#30274c", "#231e3c", "#372c50"],
  rim: ["#8a89c2", "#7d7bb5", "#949bc7"],
  deck: ["#4c8a84", "#5a9a90", "#417a78"],
  prop: ["#4b3b70", "#55447d", "#423466"],
  trinket: ["#8a60a0", "#5aa090", "#a070a4", "#70a8a0"],
  way: ["#8cc8b8", "#7cbcb0", "#9cd4c0"],
  light: 0.27,
  outline: "lancet",
  nave: "arcade",
  edge: "corbels",
  furniture: ["candles", "statue", "clock", "stairs"],
  weather: "gale",
  sky(cut) {
    fillSky(
      cut,
      ["#5a3270", "#68407c", "#4c2c66", "#744a84", "#56386c"],
      { ...EYE, glow: 0.42 },
      220,
    )
    // Clouds that go round and round
    for (let turn = 0; turn < 3; turn += 1) {
      for (let arm = 0; arm < 5; arm += 1) {
        const from = (arm / 5) * Math.PI * 2 + turn * 0.7
        const far = 260 + turn * 250
        const points: number[] = []
        for (let i = 0; i <= 6; i += 1) {
          const angle = from + i * 0.17
          const out = far + i * 22
          points.push(
            EYE.x + Math.cos(angle) * out * 1.5,
            EYE.y + Math.sin(angle) * out * 0.8,
          )
        }
        const wide = 34 + turn * 20
        cut(
          limb(points, [6, wide * 0.7, wide, wide * 1.1, wide, wide * 0.7, 6]),
          {
            colors: ["#7c5490", "#6c4884", "#8a6498"],
            light: 0.55,
            cut: fan(EYE.x, EYE.y, 40),
            inner: 2.6,
          },
        )
      }
    }
    for (const [x, y, size] of [
      [480, 90, 0.9],
      [2010, 60, 1.15],
    ]) {
      const bolt = [0, 0, 60, 0, 30, 150, 90, 150, -10, 390, 14, 220, -46, 220]
      cut(
        bolt.map((value, i) => value * size + (i % 2 ? y : x)),
        {
          colors: ["#d0ffe8", "#b8f4dc"],
          light: 1.05,
          cut: strips(1.2, 120),
        },
      )
    }
  },
  land(cut) {
    ridge(
      cut,
      [900, 790, 890, 740, 880, 770, 900, 760, 880],
      ["#543468", "#5e3c70"],
      0.5,
      170,
    )
    viaduct(cut, 330, 760, 800, 1060, HOUSE, 0.48)
    viaduct(cut, 1840, 2300, 770, 1060, HOUSE, 0.48)
    for (const [x, width, height, roof] of [
      [330, 110, 460, "cone"],
      [760, 90, 380, "crown"],
      [1010, 70, 260, "cone"],
      [1840, 100, 500, "crown"],
      [2060, 70, 300, "hat"],
      [2300, 120, 430, "cone"],
    ] as const) {
      tower(cut, {
        x,
        y: 1060,
        width,
        height,
        roof,
        wall: HOUSE,
        tile: ["#74408a", "#643880", "#844c90"],
        lamp: ["#a8f0d0", "#8ae0c4"],
        light: 0.55,
      })
    }
    cloud(cut, 560, 1000, 240, ["#5c3c70", "#6a467c"], 0.5)
    cloud(cut, 1500, 1010, 280, ["#5c3c70", "#6a467c"], 0.5)
    cut(
      [
        0,
        FAR.height,
        0,
        1070,
        320,
        1030,
        700,
        1080,
        1180,
        1040,
        1700,
        1090,
        2200,
        1040,
        FAR.width,
        1080,
        FAR.width,
        FAR.height,
      ],
      {
        colors: ["#38204a", "#422654"],
        light: 0.5,
        cut: shards(140, 8),
      },
    )
  },
}
