import { line, ring, spot } from "@/src/draw/glass/brush"
import { fan } from "@/src/draw/glass/cuts"
import { ellipse } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A brass button with four holes. */
export const oneMoreButton = emblem((cut) => {
  cut(ellipse(0, 0, 42, 42, 28), {
    colors: ["#ffcf4a", "#f0b030", "#ffe07a"],
    light: 1.15,
    cut: fan(0, 0, 10),
    strokes: Array.from({ length: 20 }, (_, i) => (i / 20) * Math.PI * 2).map(
      (turn) =>
        spot(
          ring(Math.cos(turn) * 34.5, Math.sin(turn) * 34.5, 2.2),
          "#8a4a1e",
        ),
    ),
  })
  cut(ellipse(0, 0, 27, 27, 22), {
    colors: ["#ffe492"],
    light: 1.3,
    strokes: [
      // The thread that it hung by
      line([-9, -9, 9, 9], 4, { paint: "#b85ad0" }),
      line([9, -9, -9, 9], 4, { paint: "#b85ad0" }),
    ],
  })
  for (const [x, y] of [
    [-9, -9],
    [9, -9],
    [-9, 9],
    [9, 9],
  ]) {
    cut(ellipse(x, y, 5, 5, 10), { colors: ["#4a2e5a"], light: 0.5, lead: 2 })
  }
})
