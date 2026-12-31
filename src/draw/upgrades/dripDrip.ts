import { bricks } from "@/src/draw/glass/cuts"
import { emblem } from "./emblem"

/** Honey that runs down from a comb. */
export const dripDrip = emblem((cut) => {
  cut([-46, -44, 46, -44, 46, -14, -46, -14], {
    colors: ["#ffb01e", "#f09a16", "#ffc84a"],
    light: 1.05,
    cut: bricks(18, 15),
  })
  cut(
    [
      -46, -18, 46, -18, 44, -2, 36, 8, 28, -4, 20, 2, 16, 34, 8, 38, 2, 32, 0,
      0, -8, -4, -16, 12, -24, 14, -30, 0, -42, -2,
    ],
    {
      colors: ["#ffcf4a", "#ffe08a"],
      light: 1.4,
      isSoft: true,
      cut: (x) => (x < 4 ? 0 : 1),
    },
  )
  cut([-24, 26, -16, 40, -24, 48, -32, 40], {
    colors: ["#ffd86a"],
    light: 1.5,
    isSoft: true,
  })
})
