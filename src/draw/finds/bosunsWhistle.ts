import { strips } from "@/src/draw/glass/cuts"
import { lampEye } from "@/src/draw/glass/gaze"
import { type FindLook, pane } from "./look"

const SCALES = ["#9abc34", "#b4d048", "#86a82c"]
const GREEN = { deep: "#1a4a5a", high: "#f4ff9a", round: 20 }
const TEETH = { isSharp: true, light: 1.6, outer: 5 }

/** One of the crew: it has a hat, it has teeth, and it has found the whistle. */
export const bosunsWhistle: FindLook = {
  colors: ["#8ff0d8", "#f0fff0", "#ffc84a"],
  emblem: [
    pane(
      [-82, 34, -62, 30, -16, 46, 42, 50, 50, 64, 24, 80, -34, 82, -76, 66],
      SCALES,
      { cut: strips(1.3, 44), painted: GREEN },
    ),
    ...[-22, 4, 28].map((x) =>
      pane([x - 9, 50, x + 1, 30, x + 10, 52], "#fffbe0", TEETH),
    ),
    pane(
      [
        -88, 38, -86, -8, -58, -32, -14, -34, 36, -16, 82, 2, 86, 14, 40, 16,
        -20, 22, -52, 34,
      ],
      SCALES,
      { light: 1.15, cut: strips(1.25, 50), painted: GREEN },
    ),
    ...[-14, 12, 36].map((x) =>
      pane([x - 10, 17, x, 38, x + 9, 15], "#fffbe0", TEETH),
    ),
    ...lampEye(
      {
        x: -22,
        y: -10,
        size: 11,
        color: "#ffc83a",
        high: "#fffbd0",
        inward: 1,
      },
      "angry",
    ),
    // The whistle, between its teeth.
    pane([46, 26, 92, 20, 94, 32, 70, 38, 48, 38], ["#ffd45e"], {
      light: 1.35,
      outer: 6,
      painted: { deep: "#8a3a5a", high: "#fffbd0", round: 8 },
    }),
    // And the hat, which says that all this is in order.
    pane([-76, -42, -82, -74, -50, -92, -4, -84, 14, -58, -2, -34], "#fff4d0", {
      light: 1.2,
      painted: { deep: "#8a7ad8", high: "#fffdf0", round: 20 },
    }),
    pane([-86, -46, -40, -44, 10, -32, 8, -16, -42, -28, -86, -28], "#2a5ac0", {
      light: 1.2,
      painted: { deep: "#1a1a60", high: "#8ac8ff", round: 8 },
    }),
  ],
}
