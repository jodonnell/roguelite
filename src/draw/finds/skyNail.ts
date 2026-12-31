import { line, wash } from "@/src/draw/glass/brush"
import { fan } from "@/src/draw/glass/cuts"
import type { Glass } from "@/src/draw/glass/paintPart"
import { limb } from "@/src/draw/glass/shapes"
import { type FindLook, pane, starOf } from "./look"

/** Of iron, and driven in from the right. */
const nail: Glass = [
  pane(limb([4, -10, 30, -34, 56, -58], [5, 8, 9]), ["#8c98c8", "#a4b0dc"], {
    light: 1.2,
    cut: (x) => (x > 28 ? 1 : 0),
    painted: {
      deep: "#363a78",
      high: "#f4f8ff",
      round: 8,
      strokes: [wash([12, -22, 34, -44, 52, -62], 4, 0.7, "light")],
    },
  }),
  pane([44, -76, 60, -86, 86, -56, 74, -42, 58, -58], ["#b4c0ec"], {
    light: 1.3,
    painted: { deep: "#484c90", high: "#ffffff", round: 9 },
  }),
]

/** Where it went in, the sky has a crack like a star. It is in the middle of that. */
export const nailInSky: Glass = [
  pane(starOf(0, 0, 40, 13, 6), ["#fff2b8", "#ffe28a", "#ffd45e"], {
    isSharp: true,
    light: 1.5,
    outer: 4,
    inner: 2,
    cut: fan(0, 0, 6),
  }),
  ...nail,
]

export const skyNail: FindLook = {
  colors: ["#ffe28a", "#fffbe0", "#8aa4ff"],
  emblem: [
    // A piece of the night, that has come off with it.
    pane(
      [-80, -36, -44, -76, 14, -84, 50, -60, 62, -8, 40, 40, -14, 60, -62, 34],
      ["#3c4cac", "#4a5cc0", "#34409c", "#4454b4"],
      {
        light: 1.05,
        cut: fan(-8, -12, 7),
        painted: { deep: "#1c1c5c", high: "#b4ccff", round: 20 },
      },
    ),
    ...[
      [-52, -34],
      [-30, 26],
      [20, 22],
      [-8, -62],
    ].map(([x, y]) =>
      pane(starOf(x, y, 9, 3.5, 4), "#fff6d0", {
        isSharp: true,
        light: 1.6,
        outer: 2.5,
      }),
    ),
    // The picture was never hung, but its cord was.
    pane(limb([-8, -8, -34, 42, -44, 84], [3, 3, 3]), "#ffc85a", { outer: 4 }),
    pane(limb([-8, -8, 22, 42, 34, 84], [3, 3, 3]), "#ffc85a", { outer: 4 }),
    pane([-58, 66, 48, 66, 46, 88, -56, 88], ["#d8904a", "#c47c3c"], {
      isSharp: true,
      outer: 6,
      cut: (x) => (x > -5 ? 1 : 0),
      painted: {
        deep: "#5c2a4c",
        high: "#ffe0a0",
        round: 9,
        strokes: [line([-50, 78, 0, 80, 42, 77], 3)],
      },
    }),
    ...nailInSky.map((shape) => ({
      ...shape,
      points: shape.points.map((value, i) => (i % 2 ? value - 8 : value - 8)),
      cut: undefined,
    })),
  ],
}
