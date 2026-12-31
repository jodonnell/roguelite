import { line, ring, spot } from "@/src/draw/glass/brush"
import { lampEye } from "@/src/draw/glass/gaze"
import { ellipse } from "@/src/draw/glass/shapes"
import { type FindLook, pane } from "./look"

const brass = { deep: "#7a3a30", high: "#fff2a8", round: 6 }

/** Somebody looks out of a round window. A tag at the knob says that it is taken. */
export const spareRoom: FindLook = {
  colors: ["#ffb84a", "#fff0a8", "#4fdcb2"],
  emblem: [
    pane(
      [
        -62, 84, -62, -30, -54, -62, -30, -84, 0, -90, 30, -84, 54, -62, 62,
        -30, 62, 84,
      ],
      "#6a4a9c",
      { painted: { deep: "#241050", high: "#c8a8ff", round: 10 } },
    ),
    pane(
      [
        -46, 78, -46, -28, -38, -54, -20, -70, 0, -74, 20, -70, 38, -54, 46,
        -28, 46, 78,
      ],
      ["#2c9c8c", "#38b09c", "#2c9c8c"],
      {
        outer: 5,
        cut: (x) => Math.round(x / 34),
        painted: { deep: "#1c2468", high: "#a8f4c0", round: 16 },
      },
    ),
    pane(ellipse(0, -22, 39, 39), "#e8b84a", { painted: brass }),
    pane(ellipse(0, -22, 28, 28), "#ffb84a", {
      light: 1.5,
      outer: 5,
      painted: {
        deep: "#a04a5a",
        high: "#fff0a8",
        round: 14,
        strokes: [
          spot(
            [-20, 6, -21, -18, -12, -32, 0, -36, 12, -32, 21, -18, 20, 6],
            "#2a1038",
          ),
        ],
      },
    }),
    ...[-9, 9].flatMap((x) =>
      lampEye(
        {
          x,
          y: -18,
          size: 7.5,
          color: "#ffe89a",
          high: "#fffbe0",
          inward: x < 0 ? 1 : -1,
          dark: "#2a1038",
        },
        "wide",
      ),
    ),
    pane(ellipse(32, 38, 9, 9), "#ffd45a", {
      light: 1.25,
      outer: 5,
      painted: brass,
    }),
    pane([22, 48, 42, 46, 48, 86, 24, 88], "#fff2d0", {
      light: 1.25,
      outer: 5,
      painted: {
        deep: "#b08ac0",
        high: "#ffffff",
        round: 5,
        strokes: [
          line([29, 60, 40, 59], 2.6),
          line([30, 69, 42, 68], 2.6),
          spot(ring(33, 53, 2).slice(0, 24), "ink"),
        ],
      },
    }),
  ],
}
