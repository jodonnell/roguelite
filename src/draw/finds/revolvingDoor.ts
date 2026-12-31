import { wash } from "@/src/draw/glass/brush"
import { strips } from "@/src/draw/glass/cuts"
import { ellipse } from "@/src/draw/glass/shapes"
import { type FindLook, pane } from "./look"

const brass = { deep: "#7a3a30", high: "#fff2a8", round: 9 }

/** Seen from the street, in the middle of a turn. */
export const revolvingDoor: FindLook = {
  colors: ["#4fdcb2", "#b8ffe8", "#ffcf4a"],
  emblem: [
    pane([-70, 66, -70, -44, 70, -44, 70, 66], "#1b2a5a", {
      isSharp: true,
      light: 0.8,
    }),
    pane([-6, 62, -6, -44, -62, -36, -62, 52], ["#2c9c8c", "#4cc0a4"], {
      isSharp: true,
      cut: (_, y) => (y > 8 ? 1 : 0),
      painted: { deep: "#1c2468", high: "#a8f4c0", round: 14 },
    }),
    pane([6, 62, 6, -44, 78, -56, 78, 78], ["#5fcfae", "#8ae8c4"], {
      isSharp: true,
      light: 1.3,
      cut: (_, y) => (y > 8 ? 1 : 0),
      painted: {
        deep: "#2c7c8c",
        high: "#e8fff0",
        round: 16,
        strokes: [wash([24, -30, 58, 50], 9, 0.45, "light")],
      },
    }),
    pane([10, 2, 74, 2, 74, 15, 10, 14], "#e8b84a", {
      isSharp: true,
      outer: 5,
      painted: { ...brass, round: 5 },
    }),
    pane([-7, 72, -7, -50, 7, -50, 7, 72], "#e8b84a", {
      isSharp: true,
      outer: 5,
      painted: { ...brass, round: 5 },
    }),
    pane(
      [-86, -44, -78, -68, -40, -84, 0, -90, 40, -84, 78, -68, 86, -44],
      ["#e8b84a", "#f4cc62"],
      { cut: strips(0, 44), painted: brass },
    ),
    pane(ellipse(0, 74, 84, 11), ["#6a4a9c"], {
      painted: { deep: "#241050", high: "#c8a8ff", round: 6 },
    }),
  ],
}
