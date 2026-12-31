import { emblem } from "./emblem"

/** A thick vest, sewn all over in squares. */
export const quiltedVest = emblem((cut) => {
  cut(
    [
      -19, -42, -8, -33, 0, -22, 8, -33, 19, -42, 42, -26, 32, 2, 34, 42, -34,
      42, -32, 2, -42, -26,
    ],
    {
      colors: ["#d060c4", "#f08ae0", "#a84aa8", "#ffb0ee"],
      light: 0.95,
      cut: (x, y) =>
        Math.floor((x + y + 200) / 21) * 7 + Math.floor((x - y + 200) / 21),
      inner: 2.6,
    },
  )
  cut([-3, -20, 3, -20, 4, 42, -4, 42], {
    colors: ["#ffd45a"],
    light: 1.1,
    lead: 3.4,
  })
})
