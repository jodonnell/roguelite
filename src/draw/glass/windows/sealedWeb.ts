import { fan, strips } from "../cuts"
import { ellipse, limb } from "../shapes"
import type { Cutter } from "../sheet"
import type { Picture } from "./picture"

/** Where all threads meet. */
const HUB = { x: 0, y: -450 }
const SPOKES = 14
/** How far out each ring is, and how much it sags between two spokes. */
const RINGS = [120, 222, 336, 462, 602, 760]
const SAG = 0.9
const FAR = 900

const onSpoke = (spoke: number, far: number) => {
  const turn = ((spoke + 0.5) / SPOKES) * Math.PI * 2
  return [HUB.x + Math.cos(turn) * far, HUB.y + Math.sin(turn) * far] as const
}

/** A ring that goes from spoke to spoke, and hangs inwards in between. */
const ring = (far: number) =>
  Array.from({ length: SPOKES + 1 }, (_, i) => [
    ...onSpoke(i, far),
    ...onSpoke(i + 0.5, far * SAG),
  ])
    .flat()
    .slice(0, -2)

/**
 * Letters that were never sent on, by the spoke and the ring that they hang on. Where
 * the seventh would be, she hangs up herself in the end: see `testament.ts`.
 */
const LETTERS = [
  [-474, -330, -0.2],
  [-268, -560, 0.16],
  [268, -560, -0.16],
  [474, -330, 0.2],
  [-214, -300, 0.1],
] as const
const PAPER = ["#f4e2b8", "#ecd6a4"]

const letter = (
  cut: Cutter,
  [x, y, turn]: readonly [number, number, number],
) => {
  const [c, s] = [Math.cos(turn), Math.sin(turn)]
  const placed = (points: readonly number[]) =>
    points.map((value, i) =>
      i % 2
        ? y + points[i - 1] * s + value * c
        : x + value * c - points[i + 1] * s,
    )
  cut(placed([-74, -46, 74, -46, 74, 46, -74, 46]), {
    colors: PAPER,
    light: 0.9,
    lead: 9,
  })
  cut(placed([-74, -46, 74, -46, 0, 14]), {
    colors: PAPER,
    light: 0.7,
    lead: 9,
  })
  cut(ellipse(x, y + 8, 22, 21, 16), {
    colors: ["#8a3f78"],
    light: 0.8,
    lead: 7,
  })
}

/** Her web, from wall to wall. What people have left to others has been caught in it. */
export const sealedWeb: Picture = {
  shape: "arch",
  width: 1340,
  height: 800,
  isOnFloor: true,
  draw(cut, outline) {
    cut(outline, {
      colors: ["#5d86a0"],
      light: 0.6,
      // The bare page, so that the threads are all that one sees
      shines: false,
    })
    const silk = { colors: ["#6a645e"], light: 0.9, lead: 9 }
    for (const far of RINGS) {
      cut(limb(ring(far), [4.5]), silk)
    }
    for (let i = 0; i < SPOKES; i += 1) {
      cut(limb([HUB.x, HUB.y, ...onSpoke(i, FAR)], [7, 5]), {
        ...silk,
        cut: strips(0, 400),
      })
    }
    cut(ellipse(HUB.x, HUB.y, 62, 60), {
      colors: ["#8a3f78", "#9a4c86"],
      light: 0.9,
      cut: fan(HUB.x, HUB.y, 9, [34]),
      lead: 9,
    })
    for (const one of LETTERS) letter(cut, one)
  },
}
