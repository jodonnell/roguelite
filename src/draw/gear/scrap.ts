import { pane } from "@/src/draw/finds/look"
import { fan, strips } from "@/src/draw/glass/cuts"
import type { Glass } from "@/src/draw/glass/paintPart"

/**
 * What is left on the floor of a glazier's shop: two splinters, one of the sea and one
 * of honey, still held by a bent strip of lead. It is within 90 of 0, 0.
 */
export const scrapGlass: Glass = [
  pane(
    [-24, 82, -66, 14, -34, -76, 12, -50, 8, 66],
    ["#6fe0e8", "#c8faff", "#48bcd4"],
    { isSharp: true, light: 1.35, cut: fan(-26, 4, 4) },
  ),
  pane([12, -50, 62, -66, 74, 12, 34, 60, 8, 66], ["#ffcf6e", "#ffe9ae"], {
    isSharp: true,
    light: 1.25,
    cut: fan(40, -10, 3),
  }),
  pane([-4, -84, 20, -88, 26, -8, 22, 86, -4, 88, 0, 0], "#b9c6da", {
    isSharp: true,
    light: 1.2,
    cut: strips(0, 44),
  }),
]
