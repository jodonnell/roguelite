import { strips } from "@/src/draw/glass/cuts"
import { limb } from "@/src/draw/glass/shapes"
import { type FindLook, pane } from "./look"

const ROSE = ["#ff9ab8", "#ffb4c8", "#f484a8"]
const PLUM = "#a8408a"

/** A bow that would rather be at home. One of its ends has been crying. */
export const homesickString: FindLook = {
  colors: ["#ffb0c8", "#fff0c8", "#7ae4ee"],
  emblem: [
    ...[-1, 1].flatMap((side) => {
      const turned = (points: readonly number[]) =>
        points.map((at, i) => (i % 2 ? at : at * side))
      return [
        pane(
          limb(turned([8, 0, 22, 30, 46, 44, 40, 78]), [9, 10, 10, 7]),
          ["#ffe0a0", "#fff0c8"],
          { cut: strips(0.9 * side, 26) },
        ),
        pane(
          turned([
            6, -12, 34, -52, 68, -66, 88, -54, 84, -24, 88, 4, 70, 14, 36, 6,
          ]),
          ROSE,
          {
            light: 1.2,
            cut: strips(-0.35 * side, 30),
            painted: { deep: "#7a2a88", high: "#fff0d0", round: 14 },
          },
        ),
        // Its loop, seen from inside.
        pane(turned([42, -30, 66, -44, 72, -26, 66, -8, 44, -14]), PLUM, {
          outer: 5,
        }),
      ]
    }),
    pane([-17, -30, 17, -30, 21, -10, 16, 10, -16, 10, -21, -10], "#ffd890", {
      light: 1.25,
      painted: { deep: "#8a3a7a", high: "#fffbd0", round: 10 },
    }),
    pane([-46, 58, -36, 76, -42, 89, -52, 89, -58, 76], "#7ae4ee", {
      light: 1.5,
      outer: 5,
    }),
  ],
}
