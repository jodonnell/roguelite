import type { ShotLook } from "@/src/sim/shots"
import { disc } from "../foes/pieces"
import type { Glass } from "../glass/paintPart"
import { ellipse } from "../glass/shapes"
import { FRIENDLY, type ShotView, turnAhead, withHalo } from "./shotView"

/*
 * What heroes send out by what they wear. It points to the right.
 */

/** A letter on two short wings, sealed with blue wax. */
const letter: Glass = [
  {
    points: [-14, -12, -36, -34, -8, -30, 8, -13],
    colors: ["#9ad4ff", "#cdeaff"],
    light: 1.5,
    outer: 3.5,
    cut: (x) => (x < -16 ? 0 : 1),
  },
  {
    points: [-30, -17, 30, -17, 30, 19, -30, 19],
    colors: ["#fff6e0", "#ffe9bd", "#fffdf4"],
    isSharp: true,
    light: 1.45,
    outer: 4,
    // The flap comes down to the seal.
    cut: (x, y) => (y < 2 - Math.abs(x) * 0.6 ? 0 : x < 0 ? 1 : 2),
  },
  disc(0, 4, 7, 7, "#4a8ff0", { light: 1.5, outer: 2 }),
]

/** A coin of the last fair, with a star on it. */
const penny: Glass = [
  {
    points: ellipse(0, 0, 18, 18, 18),
    colors: ["#ffcf4a", "#ffe27a", "#ffb93a"],
    light: 1.5,
    outer: 4,
    cut: (x, y) =>
      Math.hypot(x, y) < 9 ? 1 : Math.floor((Math.atan2(y, x) + 7) * 1.3) % 3,
  },
]

/** Painted ahead of time, as each may come with any swing. */
export const gearShotGlass = [letter, penny]

export const gearShots = {
  letter() {
    const view = withHalo(letter, FRIENDLY)
    return {
      view,
      draw(shot, age) {
        turnAhead(view, shot)
        // Its wings beat, and it is folded small as it goes.
        view.scale.set(1, 1 + Math.sin(age * 0.9) * 0.12)
        const left = shot.lasts ? (shot.lasts - age) / 7 : 1
        view.alpha = Math.max(0, Math.min(1, left))
      },
    }
  },
  penny() {
    const view = withHalo(penny, FRIENDLY)
    return {
      view,
      draw(_, age) {
        // It spins on its edge.
        view.scale.set(Math.max(0.25, Math.abs(Math.cos(age * 0.35))), 1)
      },
    }
  },
} satisfies Partial<Record<ShotLook, () => ShotView>>
