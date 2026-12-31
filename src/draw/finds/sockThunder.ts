import { strips } from "@/src/draw/glass/cuts"
import { type FindLook, pane } from "./look"

/** It is a warm sock, and it hums. */
export const sockThunder: FindLook = {
  colors: ["#ffe45a", "#fffbd0", "#8fd8ff"],
  emblem: [
    pane(
      [-34, -26, -4, -92, 34, -92, 16, -62, 58, -70, 14, 0, 18, -36, -10, -28],
      ["#ffe45a", "#fff08a"],
      { isSharp: true, light: 1.6, cut: strips(1.2, 40) },
    ),
    pane([58, -44, 80, -60, 74, -44, 88, -42, 62, -20, 68, -36], "#ffe45a", {
      isSharp: true,
      light: 1.5,
      outer: 5,
    }),
    pane(
      [
        -54, -14, 28, -14, 28, 18, 60, 36, 80, 56, 66, 82, 20, 84, -30, 70, -52,
        44,
      ],
      ["#58c8a8", "#fff8e4", "#48b498"],
      { cut: strips(1.35, 25), light: 1.25 },
    ),
    pane([-60, -32, 34, -32, 34, -8, -60, -8], ["#8a78e0", "#9c8cf0"], {
      isSharp: true,
      cut: strips(0, 24),
    }),
    pane(
      [44, 40, 66, 44, 82, 58, 64, 80, 46, 74, 40, 56],
      ["#ffb84a", "#ffa63a"],
      { cut: strips(0.8, 20) },
    ),
    pane([-36, 26, -10, 20, -8, 46, -34, 48], "#ffb84a", { isSharp: true }),
  ],
}
