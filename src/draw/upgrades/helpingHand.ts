import { emblem } from "./emblem"

/** A great open hand, and how small somebody is who stands in it. */
export const helpingHand = emblem((cut) => {
  cut(
    [
      -46, 6, -36, -2, -24, 10, -26, -34, -16, -38, -10, -4, -8, -44, 3, -46, 6,
      -5, 12, -40, 22, -37, 21, 0, 30, -24, 39, -19, 34, 20, 22, 42, -14, 44,
      -30, 28,
    ],
    {
      colors: ["#e07ad0", "#f09ae0", "#c85ab8"],
      light: 1.1,
      cut: (x, y) => (y < 2 ? 1 : x < -8 ? 0 : 2),
    },
  )
  cut([-10, 48, -14, 38, 24, 36, 22, 48], { colors: ["#ffd45a"], light: 1.1 })
  cut([-2, 28, -4, 14, 3, 8, 10, 14, 8, 28], {
    colors: ["#fffbe0"],
    light: 1.5,
    isSoft: true,
    lead: 3,
  })
})
