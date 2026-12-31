import { limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** Two long coat-tails, and somebody small who holds on to them. */
export const slipstream = emblem((cut) => {
  cut(limb([46, -34, 10, -34, -20, -26, -46, -36], [11, 10, 8, 2]), {
    colors: ["#4ab8e0", "#7ad4f0"],
    light: 1,
    isSoft: true,
    cut: (x) => (x > 6 ? 0 : 1),
  })
  cut(limb([46, -6, 14, -2, -14, 8, -44, 2], [12, 11, 8, 2]), {
    colors: ["#2f8ac8", "#4aa8e0"],
    light: 1,
    isSoft: true,
    cut: (x) => (x > 6 ? 0 : 1),
  })
  cut([-22, 16, -4, 12, 8, 24, 4, 42, -14, 46, -28, 34], {
    colors: ["#b08af0"],
    light: 1,
    isSoft: true,
  })
  for (const x of [-15, -4]) {
    cut([x - 4, 26, x + 4, 26, x + 4, 34, x - 4, 34], {
      colors: ["#fff2a8"],
      light: 1.45,
      lead: 2.5,
      isSoft: true,
    })
  }
  cut(limb([30, 26, 42, 22], [3, 1]), { colors: ["#ecfaff"], light: 1.2 })
  cut(limb([22, 42, 40, 38], [3, 1]), { colors: ["#ecfaff"], light: 1.2 })
})
