import { YARN } from "@/src/draw/heroes/knacks/yarn/glass"
import { bigBall } from "@/src/draw/heroes/knacks/yarn/oddGlass"
import { lampEye } from "@/src/draw/glass/gaze"
import { limb } from "@/src/draw/glass/shapes"
import { type FindLook, pane } from "./look"

const FUR = "#5b4a9c"

/** Two ears, two eyes and a tail. The cat is somewhere in between. */
export const catsHelp: FindLook = {
  colors: [YARN, "#fff0fa", "#ffb0ea"],
  emblem: [
    pane(limb([42, 48, 78, 40, 82, 2, 64, -22], [10, 10, 9, 7]), FUR, {
      painted: { deep: "#2a1c5c", high: "#b8a8ff" },
    }),
    pane([-58, -26, -58, -84, -14, -58], FUR, {
      isSharp: true,
      painted: { deep: "#2a1c5c", high: "#b8a8ff" },
    }),
    pane([20, -58, 62, -82, 58, -24], FUR, {
      isSharp: true,
      painted: { deep: "#2a1c5c", high: "#b8a8ff" },
    }),
    ...bigBall,
    ...[-1, 1].flatMap((side) =>
      lampEye(
        {
          x: side * 21,
          y: -6,
          size: 14,
          color: "#9dff6a",
          high: "#f2ffd0",
          inward: side < 0 ? 1 : -1,
          dark: "#2a0f3c",
        },
        "sly",
      ),
    ),
  ],
}
