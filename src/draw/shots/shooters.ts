import { between, line, ring, round, spot, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { ellipse } from "../glass/shapes"
import { DANGER } from "../danger/hot"
import { SCALE, type ShotView, shotGlass } from "./shotView"

/** A nutmeg as large as a head, in the lace of gold that it grew in. */
export const nutGlass: Glass = [
  {
    points: ellipse(0, 0, 37, 31, 14),
    colors: ["#c8763a"],
    light: 1.25,
    outer: 6,
    painted: {
      deep: "#5a1e50",
      high: "#ffe0a0",
      round: 22,
      strokes: [
        ...[
          [-30, -12, -12, -22, 6, -13, 27, -18],
          [-35, 3, -16, -5, 4, 5, 22, -3, 35, 2],
          [-29, 16, -10, 11, 8, 20, 26, 13],
          [-12, -22, -16, -5, -10, 11, -14, 26],
          [6, -13, 4, 5, 8, 20],
          [24, -17, 22, -3, 26, 13],
        ].map((points) =>
          line(points, 5, { paint: "#ffc23c", width: [3, 5, 4.4, 3] }),
        ),
        spot(ellipse(13, -20, 7, 3.4, 10), "#fff8d8"),
      ],
    },
  },
]

/** A marble of green glass, with a ribbon twisted through its heart. */
export const marbleGlass: Glass = [
  {
    points: round(0, 0, 36),
    colors: ["#38c8b0"],
    light: 1.35,
    outer: 6,
    painted: {
      deep: "#14408e",
      high: "#eaffd8",
      round: 24,
      strokes: [
        wash(ring(0, 0, 25, 25, 0.6, 2.6), 9, 0.7, "#a8fff0"),
        spot(
          [
            -29, -4, -17, -17, -2, -6, 11, 3, 23, -7, 29, 3, 17, 17, 2, 8, -11,
            -3, -23, 8,
          ],
          "#ffb02e",
        ),
        ...between([-25, -1, -2, 1, 25, -1], [-20, -9, 3, 5, 20, 9], 2, (at) =>
          line(at, 3, { paint: "#fff2b0", strength: 0.9 }),
        ),
        line([-29, -4, -17, -17, -2, -6, 11, 3, 23, -7], 3, {
          paint: "#7a2ad0",
        }),
        line([29, 3, 17, 17, 2, 8, -11, -3, -23, 8], 3, { paint: "#7a2ad0" }),
      ],
    },
  },
]

export const shooterShotGlass = [nutGlass, marbleGlass]

/** They are larger than what others throw. */
const LARGE = SCALE * 1.15
const grow = (age: number) => LARGE * Math.min(1, 0.6 + age / 12)

/** What those throw that stand across the room. */
export const shooterShots = {
  nutmeg(): ShotView {
    const view = shotGlass(nutGlass, DANGER)
    return {
      view,
      draw(shot, age) {
        // It tumbles head over heels.
        view.rotation = age * 0.085 * Math.sign(shot.vx || 1)
        view.scale.set(grow(age))
      },
    }
  },
  marble(): ShotView {
    const view = shotGlass(marbleGlass, DANGER)
    return {
      view,
      draw(shot, age) {
        // It spins as if it rolled on the air.
        view.rotation = age * 0.2 * Math.sign(shot.vx || 1)
        view.scale.set(grow(age))
      },
    }
  },
} satisfies Record<string, () => ShotView>
