import { emblem } from "./emblem"

/** A hoof, and lightning where it comes down. */
export const thunderHooves = emblem((cut) => {
  cut([-12, -48, 20, -48, 24, -20, -18, -20], {
    colors: ["#c8a4e8", "#b08ad8"],
    light: 0.95,
    cut: (x) => (x < 4 ? 0 : 1),
  })
  cut([-22, -22, 28, -22, 38, 6, -32, 6], {
    colors: ["#8a6a9c", "#a884b8"],
    light: 1,
    cut: (x) => (x < 0 ? 0 : 1),
  })
  cut([-34, 4, 40, 4, 42, 13, -36, 13], { colors: ["#ffd45a"], light: 1.25 })
  for (const [x, lean] of [
    [-24, -14],
    [4, 2],
    [28, 14],
  ]) {
    cut(
      [
        x,
        16,
        x + 10,
        16,
        x + 4 + lean * 0.4,
        28,
        x + 12 + lean * 0.5,
        28,
        x + lean,
        48,
        x + lean * 0.4 - 1,
        33,
        x - 7,
        33,
      ],
      {
        colors: ["#fff2a0"],
        light: 1.55,
        lead: 3,
      },
    )
  }
})
