import { bricks, strips } from "../cuts"
import { box, ellipse } from "../shapes"
import type { Cutter } from "../sheet"
import { at, beam, cells } from "./tools"

/*
 * What the halls over the roofs share. They have no far wall: behind them is the sky.
 */

const COPPER = ["#3f7f7c", "#4a8c86", "#367270"]
const SLATE = ["#33586a", "#3c6476", "#2b4d5e"]
const CLAY = ["#8a6a54", "#967460"]

/** Takes away the wall, as far as the room is wide. */
export const cutSky = (cut: Cutter, wide: number, high: number) =>
  cut(box(at(1), at(1), at(wide - 2), at(high - 2)), {
    colors: ["#000000"],
    isHole: true,
    lead: 0,
  })

/** The next roof, behind this one. */
export const roof = (
  cut: Cutter,
  [from, to, ridge, foot]: readonly [number, number, number, number],
  light = 0.34,
) => {
  const slant = Math.min(5, (to - from) / 3)
  cut(cells(from, foot, from + slant, ridge, to - slant, ridge, to, foot), {
    colors: SLATE,
    light,
    unlit: 0.7,
    cut: bricks(66, 36, 3),
    inner: 2.2,
  })
  beam(cut, [from + slant - 0.3, ridge, to - slant + 0.3, ridge], 8, {
    colors: COPPER,
    cut: strips(0, 70),
  })
}

export const chimney = (cut: Cutter, x: number, top: number, foot: number) => {
  cut(box(at(x - 0.7), at(top), at(1.4), at(foot - top)), {
    colors: SLATE,
    light: 0.42,
    cut: bricks(40, 24, 2),
  })
  cut(box(at(x - 0.95), at(top - 0.3), at(1.9), at(0.5)), {
    colors: COPPER,
    light: 0.5,
  })
  for (const side of [-0.4, 0.4]) {
    cut(ellipse(at(x + side), at(top - 0.55), 15, 20, 12), {
      colors: CLAY,
      light: 0.5,
      lead: 4,
    })
  }
}
