import { line } from "../glass/brush"
import { foeGlasses } from "../foes/index"
import { dress, gem, gilded, GOLD } from "./dress"

const LILAC = "#d0a8ff"
const VIOLET = "#7a4ad0"

const { poses: plainPoses } = foeGlasses.leaflet
/** To be copied it opens up, and never folds itself to a dart. */
const OPEN = {
  ...plainPoses.idle.pose,
  page: { y: -4, tall: 0.2, wide: 0.1 },
  left: { turn: 0.1 },
  right: { turn: -0.1 },
  hat: { y: -7, x: 0 },
  tail: { turn: -0.4 },
}
const WORN_OUT = {
  ...plainPoses.idle.pose,
  page: { y: 12, tall: -0.12 },
  left: { turn: -0.12 },
  right: { turn: 0.12 },
  jaw: { turn: 0.5 },
  hat: { y: 8, turn: 0.3 },
}

/** The first page of all, with a painted letter, and a hat folded from another. */
export const leaflet = dress("leaflet", {
  from: {
    ...foeGlasses.leaflet,
    poses: {
      ...plainPoses,
      // It opens up as wide as it can, to be read, and copied.
      "windup trick": {
        pose: { ...OPEN, leftTop: {}, rightTop: {} },
        steps: 26,
      },
      "strike trick": { pose: OPEN, steps: 4 },
      "rest trick": { pose: WORN_OUT, steps: 12 },
    },
  },
  crown: "hat",
  colors: {
    "#f6d890": "#f4e6cc",
    "#b0603e": "#8a5a9a",
    "#e8a04a": LILAC,
    "#ffe8a0": "#f0dcff",
    "#8a3450": "#4a2a9a",
    "#5a34a8": "#4a2a8a",
  },
  parts: {
    letter: {
      on: "left",
      at: [-46, -2],
      glass: [
        {
          points: [-17, -18, 16, -19, 17, 17, -16, 18],
          colors: [VIOLET],
          isSharp: true,
          outer: 3.4,
          painted: {
            deep: "#2a1a7a",
            high: "#b88aff",
            round: 6,
            strokes: [
              line([-13, 12, -14, -6, -8, -15, 8, -16, 13, -12], 2, {
                width: [2],
                paint: "#ffd878",
              }),
            ],
          },
        },
        {
          points: [
            -7, -8, 3, -14, 6, -14, 6, 7, 11, 7, 11, 13, -8, 13, -8, 7, -2, 7,
            -2, -5,
          ],
          colors: [GOLD],
          isSharp: true,
          light: 1.3,
          outer: 2,
          painted: gilded(),
        },
      ],
    },
    hat: {
      on: "page",
      at: [6, -33],
      late: 0.2,
      hops: 0.35,
      // Folded like a boat: a peak, with a brim turned up around it.
      glass: [
        {
          points: [-30, 2, -20, -20, 2, -46, 24, -20, 34, 2],
          colors: [GOLD],
          isSharp: true,
          light: 1.1,
          outer: 5,
          cut: (x) => (x < 2 ? 0 : 1),
          painted: gilded(),
        },
        {
          points: [-46, -22, -12, -8, 2, -14, 16, -8, 50, -22, 32, 7, -28, 7],
          colors: [GOLD],
          isSharp: true,
          light: 1.15,
          outer: 5,
          painted: gilded([
            line([-40, -14, -12, -1, 2, -6, 16, -1, 44, -14], 2.4, {
              width: [2.4],
              paint: "#9a4a3c",
              strength: 0.7,
            }),
          ]),
        },
        gem(2, -22, 6, VIOLET),
      ],
    },
  },
  poses: {
    windup: { pose: { hat: { y: 6, x: -8 } } },
    rest: { pose: { hat: { y: 8, turn: 0.3 } } },
  },
  fits: 0.66,
  glow: { color: "#7a5ad8", floor: "#ffe0a0" },
  splinters: ["#fff2d0", LILAC, GOLD, VIOLET],
})
