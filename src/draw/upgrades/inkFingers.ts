import { ellipse } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A hand that has been in the ink again. */
export const inkFingers = emblem((cut) => {
  cut(
    [
      -24, 48, -38, 14, -46, -4, -36, -8, -24, 10, -26, -32, -16, -34, -10, -2,
      -7, -42, 4, -42, 5, -2, 12, -34, 22, -31, 18, 4, 26, 26, 18, 48,
    ],
    {
      colors: ["#6a3ae0", "#ffe2c0"],
      light: 1.05,
      cut: (_, y) => (y < -8 ? 0 : 1),
    },
  )
  cut([28, -10, 38, 8, 46, 12, 40, 22, 42, 36, 30, 28, 20, 32, 24, 18, 16, 8], {
    colors: ["#7a4af0"],
    light: 1.1,
    isSoft: true,
  })
  cut(ellipse(38, -34, 7, 7, 12), { colors: ["#8a5aff"], light: 1.15 })
  cut(ellipse(29, 15, 4, 4, 10), { colors: ["#e0ccff"], light: 1.4, lead: 0 })
})
