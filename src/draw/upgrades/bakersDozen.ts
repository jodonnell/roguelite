import { ellipse } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A sack of flour that goes off. */
export const bakersDozen = emblem((cut) => {
  const star = Array.from({ length: 20 }, (_, i) => {
    const far = i % 2 ? 29 : 48
    const turn = (i / 20) * Math.PI * 2
    return [Math.cos(turn) * far, Math.sin(turn) * far - 4]
  }).flat()
  cut(star, {
    colors: ["#ffcf5a", "#ffe08a"],
    light: 1.35,
    cut: (x, y) => (Math.hypot(x, y) < 34 ? 1 : 0),
  })
  cut([-22, 40, -30, 14, -18, -8, 18, -8, 30, 14, 22, 40], {
    colors: ["#fffaf0", "#ecdcc4"],
    light: 1.1,
    isSoft: true,
    cut: (x) => (x < 6 ? 0 : 1),
  })
  cut([-16, -10, -22, -26, 0, -20, 22, -26, 16, -10], {
    colors: ["#e8c89a"],
    light: 1.05,
  })
  cut(ellipse(0, 16, 10, 10, 14), { colors: ["#c8824a"], light: 1, lead: 3 })
})
