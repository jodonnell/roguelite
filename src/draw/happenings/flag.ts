import { line } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { limb } from "../glass/shapes"
import { brushed } from "../folk/brushed"

/** A stick, and what was a napkin. */
export const flagGlass: Glass = [
  brushed(limb([0, 0, 2, -92], [3.6, 3]), "#d89050", { outer: 3.2 }),
  brushed([2, -92, 24, -98, 46, -88, 66, -94, 62, -72, 64, -52, 44, -46, 24, -56, 4, -50], "#fff8f0", {
    outer: 4.6,
    light: 1.35,
    painted: {
      deep: "#9c94dc",
      high: "#fffdf0",
      strokes: [
        line([22, -94, 25, -76, 22, -58], 2.6, { strength: 0.4 }),
        line([44, -86, 46, -68, 43, -50], 2.6, { strength: 0.4 }),
      ],
    },
  }),
] // prettier-ignore
