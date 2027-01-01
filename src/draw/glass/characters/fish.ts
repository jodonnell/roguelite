import { strips } from "../cuts"
import { ellipse } from "../shapes"
import type { Cutter } from "../sheet"

/** A fish of a few panes, that swims this way. */
export const fish = (
  cut: Cutter,
  [x, y]: readonly [number, number],
  long: number,
  way: 1 | -1,
  colors: readonly string[],
) => {
  const at = (points: readonly number[]) =>
    points.map((value, i) =>
      i & 1 ? y + value * long : x + way * value * long,
    )
  const look = {
    colors,
    light: 0.54,
    unlit: 0.64,
    lead: 5,
  }
  cut(at([-0.42, 0, -0.72, -0.24, -0.62, 0, -0.72, 0.24]), look)
  cut(at([0.5, 0, 0.25, -0.2, -0.1, -0.24, -0.45, 0, -0.1, 0.24, 0.25, 0.2]), {
    ...look,
    cut: strips(0, long * 0.2),
  })
  cut(ellipse(x + way * long * 0.3, y - long * 0.04, 6, 6, 10), {
    colors: ["#e8dca8"],
    light: 0.6,
    lead: 3,
  })
}
