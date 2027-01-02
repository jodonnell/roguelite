import { line } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { ellipse, limb } from "../glass/shapes"
import { DANGER } from "../danger/hot"
import { SCALE, type ShotView, turnAhead, shotGlass } from "./shotView"

const leafy = { deep: "#0e4a52", high: "#e8ff8a", round: 8 }

/** What the Earl sows: a fat pip with the first leaf already out, that flies to the right. */
export const pipGlass: Glass = [
  {
    points: limb([-8, 0, -20, -8, -30, -5], [5, 7, 2.5]),
    colors: ["#5ab83e"],
    light: 1.4,
    outer: 4,
    painted: leafy,
  },
  {
    points: ellipse(6, 0, 18, 13, 14),
    colors: ["#c87e3a"],
    light: 1.3,
    outer: 5,
    painted: {
      deep: "#6a2444",
      high: "#ffdc90",
      round: 10,
      strokes: [
        line([-6, -5, 6, -8, 18, -3], 2.4, { strength: 0.6 }),
        line([-6, 4, 6, 7, 18, 3], 2.4, { strength: 0.6 }),
      ],
    },
  },
]

export const pipShot = (): ShotView => {
  const view = shotGlass(pipGlass, DANGER)
  return {
    view,
    draw(shot, age) {
      turnAhead(view, shot)
      view.scale.set(SCALE * Math.min(1, 0.5 + age / 10))
    },
  }
}
