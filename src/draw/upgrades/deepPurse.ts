import { line, ring, spot } from "@/src/draw/glass/brush"
import { fan, strips } from "@/src/draw/glass/cuts"
import { ellipse, limb } from "@/src/draw/glass/shapes"
import { emblem } from "./emblem"

/** A purse with more in it than there is room for. */
export const deepPurse = emblem((cut) => {
  for (const [x, y] of [
    [-15, -30],
    [16, -29],
    [1, -38],
  ]) {
    cut(ellipse(x, y, 12, 12, 16), {
      colors: ["#ffd84a", "#ffe988"],
      light: 1.15,
      cut: (px) => (px < x ? 0 : 1),
      lead: 4,
    })
  }
  cut(
    [
      -28, -26, 0, -20, 28, -26, 20, -8, 40, 14, 38, 36, 18, 47, -18, 47, -38,
      36, -40, 14, -20, -8,
    ],
    {
      colors: ["#c0447a", "#d2548a", "#a83a72"],
      light: 0.92,
      cut: fan(0, -40, 26),
      strokes: [
        // Folds that the gold pulls into it
        line([-14, -4, -24, 12, -26, 30], 3),
        line([14, -4, 25, 12, 26, 30], 3),
        line([-5, 0, -8, 5], 2.6),
        // Brocade
        ...[
          [-26, 28],
          [26, 28],
          [-17, 38],
          [17, 38],
          [0, 40],
        ].map(([x, y]) =>
          spot([x, y - 4, x + 3, y, x, y + 4, x - 3, y], "#ffb6dc"),
        ),
      ],
      isSoft: true,
    },
  )
  cut(limb([-23, -9, 0, -5, 23, -9], [5, 5, 5]), {
    colors: ["#ffc23e", "#ffd66a"],
    light: 1.05,
    cut: strips(0, 15),
    lead: 4,
  })
  cut(ellipse(0, 18, 11, 11, 16), {
    colors: ["#ffd84a"],
    light: 1.1,
    strokes: [
      // A keyhole that nobody has a key for
      spot(ring(0, 16, 3.4), "#5a2040"),
      line([0, 17, 0, 24], 4.4, { paint: "#5a2040" }),
    ],
    lead: 4,
  })
})
