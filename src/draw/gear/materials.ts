import { pane } from "@/src/draw/finds/look"
import { fan, strips } from "@/src/draw/glass/cuts"
import type { Glass } from "@/src/draw/glass/paintPart"
import { box, ellipse } from "@/src/draw/glass/shapes"
import type { Material } from "@/src/sim/gear/materials"

/** Has teeth all around, like a wheel in a clock. */
const cog = (count: number, far: number, near: number) =>
  Array.from({ length: count * 4 }, (_, i) => {
    const way = ((i + 0.5) / (count * 4)) * Math.PI * 2
    const reach = i % 4 < 2 ? far : near
    return [Math.cos(way) * reach, Math.sin(way) * reach]
  }).flat()

/** What gear is made of. Each is within 90 of 0, 0, and told by its outline. */
export const materialGlass: Readonly<Record<Material, Glass>> = {
  // A splinter.
  glass: [
    pane(
      [-20, 84, -58, 10, -14, -84, 34, -40, 56, 26, 22, 70],
      ["#6fe0e8", "#c8faff", "#48bcd4"],
      {
        isSharp: true,
        light: 1.35,
        cut: fan(-6, 4, 5),
      },
    ),
  ],
  // A bar.
  lead: [
    pane([-54, -36, 30, -54, 80, -26, -6, -4], "#d4dcea", {
      isSharp: true,
      light: 1.3,
    }),
    pane([-54, -36, -6, -4, -14, 58, -78, 22], "#6b7a94", { isSharp: true }),
    pane([-6, -4, 80, -26, 86, 28, -14, 58], ["#8f9db4", "#a5b2c8"], {
      isSharp: true,
      cut: strips(0, 46),
    }),
  ],
  // The end of a candle.
  wax: [
    pane(
      [-48, 74, -46, -14, -20, 0, -2, -20, 22, -4, 46, -16, 48, 74],
      ["#ffe2a8", "#fff4d8", "#f2c880"],
      { cut: strips(0, 32), light: 1.25 },
    ),
    pane([-11, -24, -15, -46, 0, -84, 15, -46, 11, -24], "#ffc23e", {
      light: 1.7,
      outer: 6,
    }),
  ],
  brass: [
    pane(cog(8, 82, 58), ["#ffbe3c", "#ffd873", "#e09a2c"], {
      isSharp: true,
      light: 1.25,
      cut: fan(0, 0, 8),
    }),
    pane(ellipse(0, 0, 22), "#2a2050", { light: 0.6 }),
  ],
  // On its reel.
  thread: [
    pane(box(-40, -46, 80, 92), ["#c08aff", "#dcbcff", "#a066f0"], {
      isSharp: true,
      light: 1.3,
      cut: strips(1.25, 18),
      inner: 3,
    }),
    pane(box(-60, -72, 120, 28), "#d8a468", { isSharp: true, light: 1.15 }),
    pane(box(-60, 44, 120, 28), "#d8a468", { isSharp: true, light: 1.15 }),
  ],
}
