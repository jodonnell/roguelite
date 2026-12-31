import { fan, strips } from "@/src/draw/glass/cuts"
import { limb } from "@/src/draw/glass/shapes"
import { type FindLook, pane } from "./look"

/** A day with nothing on it yet but the sun. */
export const spareTomorrow: FindLook = {
  colors: ["#ffd86a", "#fffbe4", "#ffa84a"],
  pops: 60,
  emblem: [
    pane([-62, -62, 62, -62, 66, 44, 34, 82, -62, 78], ["#fff8e6", "#fff0d0"], {
      isSharp: true,
      light: 1.2,
    }),
    pane([34, 82, 30, 46, 66, 44], ["#e8d4a4"], { isSharp: true }),
    pane([-62, -78, 62, -78, 62, -50, -62, -50], ["#4aa8c8", "#5cbcd8"], {
      isSharp: true,
      cut: strips(0, 32),
    }),
    ...[-36, 0, 36].map((x) =>
      pane(limb([x, -88, x, -64], [5, 5]), "#ffd45a", { outer: 5 }),
    ),
    ...[-2.8, -2.18, -1.57, -0.96, -0.34].map((way) =>
      pane(
        limb(
          [
            Math.cos(way) * 34,
            34 + Math.sin(way) * 34,
            Math.cos(way) * 54,
            34 + Math.sin(way) * 54,
          ],
          [6, 3],
        ),
        "#ffb84a",
        { outer: 4 },
      ),
    ),
    pane([-28, 34, -22, 14, 0, 4, 22, 14, 28, 34], ["#ffc83e", "#ffd86a"], {
      light: 1.5,
      cut: fan(0, 34, 12),
    }),
    pane([-46, 34, 46, 34, 46, 44, -46, 44], ["#58c0a0", "#48a88c"], {
      isSharp: true,
      cut: strips(0, 24),
      outer: 5,
    }),
  ],
}
