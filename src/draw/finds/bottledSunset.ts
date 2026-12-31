import { fan, strips } from "@/src/draw/glass/cuts"
import { limb } from "@/src/draw/glass/shapes"
import { type FindLook, pane } from "./look"

/** Serve cool. */
export const bottledSunset: FindLook = {
  colors: ["#ff9a5a", "#ffe8b0", "#c878e8"],
  pops: 40,
  emblem: [
    pane(limb([0, -36, 0, -66], [17, 16]), "#cfeeff", { light: 1.3 }),
    pane([-14, -90, 14, -90, 17, -64, -17, -64], ["#c98a50", "#b87840"], {
      isSharp: true,
      cut: strips(0, 14),
    }),
    pane(
      [
        0, -44, 25, -39, 35, -35, 42, -30, 48, -26, 52, -21, 56, -17, 59, -12,
        -59, -12, -56, -17, -52, -21, -48, -26, -42, -30, -35, -35, -25, -39, 0,
        -44,
      ],
      ["#c878e8", "#b868dc"],
      { isSharp: true, cut: strips(0, 48) },
    ),
    pane(
      [
        59, -12, 61, -9, 63, -5, 64, -2, 65, 2, 66, 5, 67, 9, 67, 12, -67, 12,
        -67, 9, -66, 5, -65, 2, -64, -2, -63, -5, -61, -9, -59, -12,
      ],
      ["#ff9ad0", "#ff8ac4"],
      { isSharp: true, outer: 5, cut: strips(0.1, 44) },
    ),
    pane(
      [
        67, 12, 68, 16, 68, 20, 68, 24, 67, 28, 67, 32, 66, 36, 65, 40, -65, 40,
        -66, 36, -67, 32, -67, 28, -68, 24, -68, 20, -68, 16, -67, 12,
      ],
      ["#ffa85a", "#ffb870"],
      { isSharp: true, light: 1.25, outer: 5, cut: strips(-0.1, 40) },
    ),
    pane(
      [
        65, 40, 62, 46, 59, 52, 54, 58, 49, 65, 41, 71, 31, 77, 12, 83, -12, 83,
        -31, 77, -41, 71, -49, 65, -54, 58, -59, 52, -62, 46, -65, 40,
      ],
      ["#5a6ad8", "#6c7ce8"],
      { isSharp: true, outer: 5, cut: strips(1.57, 16) },
    ),
    pane([-31, 40, -27, 20, 0, 6, 27, 20, 31, 40], ["#ffe46a", "#fff0a0"], {
      light: 1.7,
      cut: fan(0, 40, 10),
    }),
    pane([-46, -8, -34, -24, -28, -18, -40, 0], "#ffffff", {
      light: 1.7,
      outer: 0,
    }),
  ],
}
