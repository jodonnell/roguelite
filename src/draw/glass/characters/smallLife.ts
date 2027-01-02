import { ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"

/*
 * Who lives at the far wall of several rooms, and minds nobody. All of it is small, dark
 * and round, with no eyes that glow: so nobody takes it for a foe, or for a thing to take.
 */

const FUR = { colors: ["#5c4684", "#664e90"], light: 0.56, lead: 3.4 }
const EAR = { colors: ["#c07a96"], light: 0.6, lead: 3 }

/** A mouse that sits up, with its feet here, and looks to one side. Places in pixels. */
export const mouse = (
  cut: Cutter,
  x: number,
  foot: number,
  way: 1 | -1 = 1,
) => {
  const at = (across: number, up: number) => [x + across * way, foot - up]
  cut(
    limb(
      [at(-12, 5), at(-28, 3), at(-37, 11), at(-31, 20)].flat(),
      [3.4, 3, 2.4, 1.4],
    ),
    { ...EAR, light: 0.5 },
  )
  const oval = (across: number, up: number, a: number, b: number) =>
    ellipse(x + across * way, foot - up, a, b, 18)
  cut(oval(0, 15, 18, 16), FUR)
  cut(oval(-4, 43, 9, 9), EAR)
  cut(
    [
      at(-9, 34),
      at(2, 42),
      at(13, 36),
      at(23, 27),
      at(12, 24),
      at(-6, 26),
    ].flat(),
    { ...FUR, isSoft: true },
  )
  cut(oval(5, 44, 8, 8.5), EAR)
}
