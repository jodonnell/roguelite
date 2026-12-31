import type { Emblem } from "./emblem"

/** Three swings, one after the other. The last of them has got away. */
export const thirdCharm: Emblem = {
  feather: ["#4aa0e0", "#62b4ee", "#3a8ccc"],
  draw(cut) {
    const crescent = (x: number, size: number) =>
      [
        -8, -44, 8, -36, 19, -18, 22, 0, 19, 18, 8, 36, -8, 44, 4, 22, 8, 0, 4,
        -22,
      ].map((at, i) => at * size + (i % 2 ? 0 : x))
    const halves = (_: number, y: number) => (y < -14 ? 0 : y < 14 ? 1 : 2)
    cut(crescent(-40, 0.62), {
      colors: ["#5a6ab4", "#6a7cc8"],
      light: 0.85,
      cut: halves,
      lead: 4,
    })
    cut(crescent(-19, 0.82), {
      colors: ["#7a9ae4", "#8eacf0"],
      light: 0.95,
      cut: halves,
      lead: 4,
    })
    cut(crescent(12, 1.05), {
      colors: ["#ffe27a", "#fff4c0", "#ffcf4a"],
      light: 1.3,
      cut: halves,
    })
    for (const [x, y, size] of [
      [43, -28, 7],
      [47, 4, 5],
      [41, 30, 6],
    ]) {
      cut([x - size, y, x, y - size * 1.5, x + size, y, x, y + size * 1.5], {
        colors: ["#fffbe8"],
        light: 1.35,
        lead: 3,
      })
    }
  },
}
