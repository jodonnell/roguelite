import { line, ring, wash } from "@/src/draw/glass/brush"
import { ellipse } from "@/src/draw/glass/shapes"
import { type FindLook, pane } from "./look"

const wood = { deep: "#1c2468", high: "#a8f4c0", round: 12 }
const brass = { deep: "#7a3a30", high: "#fff2a8", round: 5 }

/** Both leaves are up, and there is light on the stairs. */
export const cellarHatch: FindLook = {
  colors: ["#ffd45a", "#fff2b8", "#4fdcb2"],
  emblem: [
    pane([-44, 40, -62, -74, 0, -90, 62, -74, 44, 40], ["#ffe08a", "#ffd062"], {
      light: 1.6,
      outer: 5,
      cut: (x) => Math.round(x / 40),
      painted: { deep: "#ff9a4a", high: "#fffbe0", round: 24 },
    }),
    ...([-1, 1] as const).flatMap((side) => [
      pane(
        [side * 46, 44, side * 88, 30, side * 82, -62, side * 48, -44],
        ["#2c9c8c", "#38b09c"],
        {
          isSharp: true,
          cut: (x) => Math.floor(Math.abs(x) / 66),
          painted: {
            ...wood,
            strokes: [wash([side * 74, -44, side * 78, 20], 5, 0.4, "light")],
          },
        },
      ),
      pane(ellipse(side * 58, -8, 8, 9), "#e8b84a", {
        outer: 5,
        painted: brass,
      }),
    ]),
    pane([-78, 44, 78, 44, 90, 76, -90, 76], ["#6a4a9c", "#7a58b0"], {
      isSharp: true,
      cut: (x) => Math.round(x / 58),
      painted: {
        deep: "#241050",
        high: "#c8a8ff",
        round: 9,
        strokes: [line([-80, 68, 80, 68], 2.4, { strength: 0.6 })],
      },
    }),
    // Steps, down to where it is warm.
    pane([-34, 40, 34, 40, 28, 22, -28, 22], "#c87a4a", {
      isSharp: true,
      outer: 5,
      painted: { deep: "#5a143e", high: "#ffc06a", round: 6 },
    }),
    pane(ring(0, -42, 13).slice(0, 24), "#fffbe0", { light: 1.7, outer: 4.5 }),
  ],
}
