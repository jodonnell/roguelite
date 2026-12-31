import { emblem } from "./emblem"

/** An open book, and what comes out of it when it is read aloud. */
export const readAloud = emblem((cut) => {
  cut([0, 12, -34, -46, 0, -34, 34, -46], {
    colors: ["#c89aff", "#e0c0ff", "#b07af4"],
    light: 1.3,
    cut: (x) => (x < -9 ? 0 : x > 9 ? 2 : 1),
  })
  cut(
    [
      0, -30, 5, -18, 17, -16, 8, -8, 11, 4, 0, -3, -11, 4, -8, -8, -17, -16,
      -5, -18,
    ],
    {
      colors: ["#ffe27a"],
      light: 1.55,
    },
  )
  for (const side of [-1, 1]) {
    cut(
      [0, 14, side * 24, 4, side * 48, 10, side * 46, 40, side * 22, 34, 0, 44],
      {
        colors: ["#fffae4", "#f0e4cc"],
        light: 1.1,
        cut: (_, y) => Math.floor(y / 9),
        isSoft: false,
      },
    )
  }
  cut([-4, 12, 4, 12, 4, 47, -4, 47], { colors: ["#8a4ac0"], light: 0.9 })
})
