import { line, ring, spot } from "@/src/draw/glass/brush"
import { emblem } from "./emblem"

/** A hoof, and lightning where it comes down. */
export const thunderHooves = emblem((cut) => {
  cut([-12, -48, 20, -48, 24, -20, -18, -20], {
    colors: ["#c8a4e8", "#b08ad8"],
    strokes: [-10, -2, 6, 14].map((x) =>
      line([x, -46, x - 2, -34, x + 1, -24], 2.4),
    ),
    light: 0.95,
    cut: (x) => (x < 4 ? 0 : 1),
  })
  cut([-22, -22, 28, -22, 38, 6, -32, 6], {
    colors: ["#8a6a9c", "#a884b8"],
    strokes: [
      line([-20, -14, 4, -11, 28, -14], 2.6, { paint: "#f0d8ff" }),
      line([-27, -3, 4, 0, 34, -3], 2.6),
    ],
    light: 1,
    cut: (x) => (x < 0 ? 0 : 1),
  })
  cut([-34, 4, 40, 4, 42, 13, -36, 13], {
    colors: ["#ffd45a"],
    light: 1.25,
    strokes: [-22, -8, 16, 30].map((x) => spot(ring(x, 8.5, 2), "#5a2a50")),
  })
  for (const [x, lean] of [
    [-24, -14],
    [4, 2],
    [28, 14],
  ]) {
    cut(
      [
        x,
        16,
        x + 10,
        16,
        x + 4 + lean * 0.4,
        28,
        x + 12 + lean * 0.5,
        28,
        x + lean,
        48,
        x + lean * 0.4 - 1,
        33,
        x - 7,
        33,
      ],
      {
        colors: ["#fff2a0"],
        light: 1.55,
        lead: 3,
      },
    )
  }
})
