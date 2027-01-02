import { fan, strips } from "../cuts"
import { ellipse, flipped, limb } from "../shapes"
import type { Picture } from "./picture"

/**
 * The pipes of one side, from the middle outwards: where each stands, half its width,
 * and where it ends. The mouths of all of them lie on one great curve.
 */
const PIPES = [
  { x: 172, half: 62, top: -640, mouth: -250 },
  { x: 296, half: 55, top: -560, mouth: -232 },
  { x: 404, half: 47, top: -468, mouth: -208 },
  { x: 496, half: 40, top: -366, mouth: -180 },
  { x: 572, half: 32, top: -262, mouth: -152 },
] as const
const TIN = [
  ["#6a8cc4", "#7a9cd0"],
  ["#5c80bc", "#6c90c8"],
]
const GILT = ["#d8a648", "#e4b458"]
const CASE = -96
/** Where the longest two stood, there is only light now. */
const GAP = { half: 96, top: -706 }

/** What still glimmers as they come, from the middle of the window. */
export const DRAFT = [
  { x: 0, y: -60 },
  { x: 0, y: 60 },
  { x: 0, y: 180 },
]

/** An organ as wide as the hall, with a hole in the middle where the two of them were. */
export const windOrgan: Picture = {
  shape: "arch",
  width: 1340,
  height: 800,
  isOnFloor: true,
  draw(cut, outline) {
    cut(outline, {
      colors: ["#24409a", "#2c4cac", "#2a46a0", "#3454b4"],
      light: (x, y) =>
        0.34 + 0.44 * Math.exp(-(x * x + (y + 520) ** 2) / 90000),
      cut: fan(0, -470, 16, [300, 480]),
      lead: 8,
    })
    cut(
      [
        -GAP.half, CASE, -GAP.half, GAP.top + 96, 0, GAP.top, GAP.half,
        GAP.top + 96, GAP.half, CASE,
      ], // prettier-ignore
      {
        colors: ["#ffe9a8", "#fff2c8", "#ffdc88"],
        light: (_, y) => 0.95 + 0.4 * Math.exp(-((y + 480) ** 2) / 40000),
        cut: fan(0, CASE + 90, 44),
        lead: 9,
      },
    )
    for (const way of [flipped, (points: readonly number[]) => points]) {
      // The longest hide what is behind them
      for (const [i, { x, half, top, mouth }] of PIPES.entries()) {
        const foot = mouth + 64
        cut(
          way([
            x - half, top - 10, x, top - 20, x + half, top - 10, x + half, foot,
            x + 12, CASE + 8, x - 12, CASE + 8, x - half, foot,
          ]), // prettier-ignore
          {
            colors: TIN[i % 2],
            // Round, with the light of the gap on its inner side
            light: (px) =>
              0.5 +
              0.34 *
                Math.max(0, 1 - Math.abs(Math.abs(px) - x + half * 0.4) / half),
            cut: strips(Math.PI / 2, 210),
            lead: 8,
          },
        )
        cut(
          way([
            x, mouth - half * 1.5, x + half * 0.66, mouth, x, mouth + 12,
            x - half * 0.66, mouth,
          ]), // prettier-ignore
          { colors: GILT, light: 0.86, lead: 5 },
        )
        cut(
          way(
            limb(
              [
                x - half * 0.62,
                mouth + 14,
                x,
                mouth + 24,
                x + half * 0.62,
                mouth + 14,
              ],
              [8],
            ),
          ),
          { colors: ["#101a48"], light: 0.4, lead: 4 },
        )
      }
      // A rail follows the mouths down, and curls up in the end as a wind does
      cut(
        way(
          limb(
            [
              96, -392, 230, -372, 352, -334, 452, -286, 536, -232, 604, -176,
            ], // prettier-ignore
            [13, 13, 12, 11, 10, 8],
          ),
        ),
        { colors: GILT, light: 0.8, cut: strips(0, 96), lead: 5 },
      )
    }
    cut([-670, 130, -670, CASE, 0, CASE - 12, 670, CASE, 670, 130], {
      colors: ["#223684", "#283e90", "#1e3078"],
      light: 0.5,
      cut: strips(0, 168),
      lead: 8,
    })
    cut(ellipse(0, -470, 62, 62), {
      colors: ["#fff6d8", "#ffeebc"],
      light: 1.3,
      cut: fan(0, -470, 8),
      lead: 6,
    })
  },
}
