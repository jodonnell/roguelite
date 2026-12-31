import { line, ring, wash } from "@/src/draw/glass/brush"
import { fan } from "@/src/draw/glass/cuts"
import { lampEye } from "@/src/draw/glass/gaze"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { DARK, type FindLook, pane } from "./look"

const WOOD = { deep: "#3c1f54", high: "#f0b880", round: 7, hatch: 0.1 }

/** It still waits for them to come and eat. */
export const dinnerGong: FindLook = {
  colors: ["#ffcf7a", "#fff4d0", "#c8a4ff"],
  emblem: [
    pane(
      limb(
        [-70, 84, -66, 0, -56, -66, 0, -84, 56, -66, 66, 0, 70, 84],
        [9, 8, 8, 8, 8, 8, 9],
      ),
      "#8a5a8c",
      { painted: WOOD },
    ),
    pane(limb([-30, -72, -26, -46], [3, 3]), "#fff0cc", { outer: 4 }),
    pane(limb([30, -72, 26, -46], [3, 3]), "#fff0cc", { outer: 4 }),
    pane(ellipse(0, 6, 56, 56, 28), ["#e8a448", "#f0b45a", "#dc9640"], {
      light: 1.2,
      cut: fan(0, 6, 9, [34]),
      painted: {
        deep: "#6c3c70",
        high: "#fff0b4",
        round: 16,
        hatch: 0.1,
        strokes: [
          wash(ring(0, 6, 44, 44), 7, 0.35),
          line([-12, 26, 0, 21, 13, 26], 3.4),
        ],
      },
    }),
    ...lampEye(
      {
        x: -15,
        y: 0,
        size: 9,
        color: "#fff0a0",
        high: "#ffffe0",
        dark: DARK,
        inward: 1,
      },
      "angry",
    ),
    ...lampEye(
      {
        x: 15,
        y: 0,
        size: 9,
        color: "#fff0a0",
        high: "#ffffe0",
        dark: DARK,
        inward: -1,
      },
      "angry",
    ),
    // What it is struck with.
    pane(limb([34, 84, 62, 40], [4.5, 4.5]), "#c88a5a", { painted: WOOD }),
    pane(ellipse(66, 32, 17, 15), "#c8a4ff", {
      light: 1.25,
      painted: { deep: "#4c3c9c", high: "#f6ecff", round: 12 },
    }),
  ],
}
