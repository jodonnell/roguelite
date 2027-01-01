import { line } from "@/src/draw/glass/brush"
import { box, limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A piano on its way down, with its lid open. */
export const fallingPiano = emblem((cut) => {
  cut([-40, -20, -10, -48, 40, -34, 34, -8], {
    colors: ["#6a4ab0", "#7a5ac4"],
    light: 0.95,
    cut: (x) => (x < 8 ? 0 : 1),
    strokes: [
      line([-30, -19, -8, -40, 32, -30], 2.8, { paint: "#d8c4ff" }),
      line([-12, -18, 4, -36], 2.4),
      line([2, -15, 16, -33], 2.4),
    ],
  })
  cut([-46, -14, 38, -6, 42, 12, -46, 6], {
    colors: ["#4a3490"],
    light: 0.9,
    strokes: [line([-42, -8, 0, -3, 36, 1], 3, { paint: "#ffcf4a" })],
  })
  // Its keys
  cut([-46, 6, 42, 12, 40, 24, -46, 18], {
    colors: ["#fffbe8", "#e8e0f4"],
    light: 1.2,
    cut: (x) => Math.floor((x + 50) / 11),
  })
  for (const x of [-34, -12, 10, 27]) {
    cut(box(x, 6 + x * 0.06, 6, 8), {
      colors: ["#1c1440"],
      light: 0.4,
      lead: 1.5,
    })
  }
  cut(limb([-36, 20, -40, 44], [6, 3]), { colors: ["#5a3ea0"], light: 0.9 })
  cut(limb([32, 24, 36, 46], [6, 3]), { colors: ["#5a3ea0"], light: 0.9 })
  cut([-14, 34, -6, 30, 2, 36, -6, 44], {
    colors: ["#ffd45a"],
    light: 1.4,
    isSoft: true,
  })
  cut([10, 40, 16, 36, 22, 41, 16, 48], {
    colors: ["#ffd45a"],
    light: 1.4,
    isSoft: true,
  })
})
