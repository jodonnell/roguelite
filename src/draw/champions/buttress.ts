import { dress, GOLD } from "./dress"

const STONE = "#d8d0e8"
const GREEN = "#6fb8a0"

/** So old that its brass is green. It wears the top of a tower. */
export const buttress = dress("buttress", {
  colors: {
    "#d9983a": GREEN,
    "#c98a34": "#549a86",
    "#a8692c": "#3a6f66",
    "#e8aa48": "#8accb0",
    "#6f8fb0": "#8f78c0",
    "#5f7ba0": "#7a64b0",
  },
  parts: {
    beard: {
      on: "head",
      at: [18, 32],
      late: 0.55,
      hangs: true,
      isBehind: true,
      glass: [
        {
          points: [-18, -10, 20, -10, 18, 12, 8, 34, 0, 56, -10, 36, -18, 14],
          colors: ["#fff6dc", "#e8dcc8"],
          cut: (x, y) => (x < 0 ? 0 : 1) + (y < 20 ? 0 : 1),
        },
        {
          points: [-13, 22, 15, 22, 13, 32, -11, 32],
          colors: [GOLD],
          isSharp: true,
          light: 1.3,
          outer: 3.4,
        },
      ],
    },
    crown: {
      on: "head",
      at: [12, -34],
      late: 0.06,
      hops: 0.15,
      glass: [
        {
          points: [
            -24, 0, -28, -44, -16, -44, -16, -34, -6, -34, -6, -44, 6, -44, 6,
            -34, 16, -34, 16, -44, 28, -44, 24, 0,
          ],
          colors: [STONE, "#b8a8d8", "#e8e0f8"],
          isSharp: true,
          light: 1.1,
          outer: 5,
          cut: (x, y) => {
            const course = Math.floor(y / 15)
            return course * 7 + Math.floor((x + (course & 1) * 9) / 18) + 90
          },
        },
        {
          // Somebody is still at home.
          points: [-6, -8, -6, -20, 0, -27, 6, -20, 6, -8],
          colors: [GOLD],
          light: 1.8,
          outer: 3,
        },
      ],
    },
  },
  poses: {
    rest: { pose: { crown: { turn: 0.25, x: 5 } } },
  },
  fits: 0.94,
  splinters: [GREEN, STONE, "#fff0c4", GOLD, "#8f78c0"],
})
