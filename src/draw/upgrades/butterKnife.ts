import { emblem } from "./emblem"

/** A round-nosed knife, as tall as a tower, and what it was meant for. */
export const butterKnife = emblem((cut) => {
  cut([-46, 26, 30, 26, 46, 14, 46, 38, 30, 48, -46, 48], {
    colors: ["#ffe27a", "#ffd04a", "#ffc02e"],
    light: 1.15,
    cut: (x, y) => (y < 26 ? 0 : x > 30 ? 2 : 1),
  })
  cut([-12, 34, -15, -4, -9, -22, 4, -26, 15, -18, 15, 34], {
    colors: ["#f4faff", "#d0e4f6"],
    light: 1.15,
    isSoft: true,
    cut: (x) => (x < 3 ? 0 : 1),
  })
  cut([-9, -22, -8, -47, 8, -47, 10, -22], {
    colors: ["#c07a4a", "#d8925a"],
    light: 0.95,
    cut: (_, y) => (y < -35 ? 0 : 1),
  })
})
