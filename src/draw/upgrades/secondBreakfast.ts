import { fan } from "@/src/draw/glass/cuts"
import { ellipse } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A fried egg on a plate, and a second one. */
export const secondBreakfast = emblem((cut) => {
  cut(ellipse(0, 6, 46, 40, 28), {
    colors: ["#8ac0ff", "#b4d8ff", "#6aa4ec"],
    light: 0.95,
    cut: fan(0, 6, 12, [34]),
  })
  const fried = (x: number, y: number, turn: number) => {
    const outline = Array.from({ length: 14 }, (_, i) => {
      const angle = (i / 14) * Math.PI * 2 + turn
      const far = 19 + Math.sin(i * 2.4 + turn) * 3
      return [x + Math.cos(angle) * far, y + Math.sin(angle) * far * 0.86]
    }).flat()
    cut(outline, {
      colors: ["#fffdf4", "#f4ecdc"],
      light: 1.2,
      cut: fan(x, y, 5),
      isSoft: true,
    })
    cut(ellipse(x, y, 8, 7.5, 12), {
      colors: ["#ffb52e"],
      light: 1.2,
      lead: 3.4,
    })
  }
  fried(-15, -5, 0)
  fried(15, 16, 1.7)
})
