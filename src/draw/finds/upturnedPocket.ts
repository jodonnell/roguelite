import { alongLines, line } from "@/src/draw/glass/brush"
import { ring } from "@/src/draw/glass/brush"
import { type FindLook, pane, starOf } from "./look"

/** Three things fly out of it, each its own way. */
export const upturnedPocket: FindLook = {
  colors: ["#6af0c8", "#fff0b0", "#4a8ae0"],
  emblem: [
    pane(
      [-52, 84, -62, 40, -44, 8, -14, 0, 18, 0, 46, 8, 62, 40, 52, 84, 0, 90],
      ["#1f8a8a", "#2a9c98", "#1c7a86"],
      {
        cut: alongLines(
          [-24, -10, -20, 40, -26, 100],
          [24, -10, 20, 40, 26, 100],
        ),
        painted: {
          deep: "#1c1058",
          high: "#8affd8",
          round: 26,
          strokes: [-34, 0, 34].map((x) => line([x - 6, 74, x + 6, 74], 4)),
        },
      },
    ),
    pane(
      [-58, 14, -34, -6, 0, 2, 34, -6, 58, 14, 40, 26, 0, 20, -40, 26],
      ["#e8dcff"],
      {
        light: 1.3,
        painted: { deep: "#6a58b8", high: "#ffffff", round: 8 },
      },
    ),
    pane(ring(-52, -40, 23).slice(0, 48), "#f0b83c", { light: 1.3 }),
    pane(starOf(2, -58, 32, 15, 5), "#ffe89a", { light: 1.5, isSharp: true }),
    pane([32, -36, 56, -70, 78, -44, 56, -14], ["#5ad0f0", "#9ae8ff"], {
      light: 1.3,
      isSharp: true,
      cut: alongLines([56, -80, 56, 0]),
    }),
  ],
}
