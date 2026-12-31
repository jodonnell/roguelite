import type { Glass } from "@/src/draw/glass/paintPart"
import { fan } from "@/src/draw/glass/cuts"
import { pane, starOf } from "@/src/draw/finds/look"
import { ellipse } from "@/src/draw/glass/shapes"

/*
 * What stands behind a piece, to tell its tier by its outline as well as by its
 * color: the finer it is, the more points it has.
 */

const BACK = ["#1c2050", "#232860", "#1a1d48"]
const back = pane(ellipse(0, 0, 100), BACK, {
  cut: fan(0, 0, 8, [58]),
  light: 0.8,
  inner: 3,
  outer: 5,
})

const petals = (count: number, far: number, size: number, colors: string[]) =>
  Array.from({ length: count }, (_, i) => {
    const way = (i / count) * Math.PI * 2 - Math.PI / 2
    return pane(
      ellipse(Math.cos(way) * far, Math.sin(way) * far, size),
      colors[i % colors.length],
      { light: 1.25, outer: 6 },
    )
  })

/** Cut where two spikes meet, as a joint in a tip fills it with lead. */
const spikes = (count: number) => fan(0, 0, count, [1])

const hoop = (colors: string[], rays: number, light = 1.15) =>
  pane(ellipse(0, 0, 118), colors, { cut: fan(0, 0, rays), light, outer: 7 })

/** By tier. Each is within 150 of 0, 0. */
export const frames: readonly Glass[] = [
  [hoop(["#77869f", "#8b9ab2"], 8), back],
  [
    ...petals(4, 120, 20, ["#ffd873", "#f2b437"]),
    hoop(["#f2b437", "#d8962c"], 12),
    back,
  ],
  [
    ...petals(8, 116, 24, ["#ffffff", "#cfe0f2"]),
    hoop(["#dcebfa", "#b4c9e2"], 16),
    back,
  ],
  [
    pane(starOf(0, 0, 146, 108, 8), ["#c48cff", "#a65ff2"], {
      isSharp: true,
      cut: spikes(8),
      light: 1.35,
      outer: 7,
    }),
    hoop(["#8441d6", "#a65ff2"], 16),
    back,
  ],
  [
    pane(starOf(0, 0, 150, 104, 12), ["#c4f4ff", "#fff0b8", "#ffd0f2"], {
      isSharp: true,
      cut: spikes(12),
      light: 1.6,
      outer: 5,
    }),
    hoop(["#ffffff", "#e4f6ff", "#fff6d8"], 24, 1.5),
    back,
  ],
]
