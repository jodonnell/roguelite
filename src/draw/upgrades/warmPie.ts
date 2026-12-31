import { fan } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A pie with a crust like a lattice, still steaming. */
export const warmPie = emblem((cut) => {
  const steam = { colors: ["#f4f0ff"], light: 1, isSoft: true, lead: 3.4 }
  cut(limb([-13, -20, -20, -30, -10, -38, -16, -48], [3, 5, 5, 2]), steam)
  cut(limb([13, -20, 6, -30, 17, -38, 11, -48], [3, 5, 5, 2]), steam)
  cut([-38, 10, 38, 10, 28, 40, -28, 40], {
    colors: ["#46a85a", "#6ac878", "#2f8a4a"],
    light: 0.95,
    cut: (x) => Math.floor((x + 60) / 15),
  })
  cut(ellipse(0, 3, 46, 18, 26), {
    colors: ["#f0b45e", "#ffd08a", "#d8903e"],
    light: 1.05,
    cut: fan(0, 3, 14, [40]),
  })
  cut(ellipse(0, 1, 29, 9, 20), {
    colors: ["#8258dc", "#ffd08a"],
    light: 1,
    cut: (x, y) =>
      Math.floor((x + y * 2 + 200) / 11) + Math.floor((x - y * 2 + 200) / 11),
    lead: 3.4,
    inner: 1.8,
  })
})
