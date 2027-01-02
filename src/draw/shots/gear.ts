import { Container } from "pixi.js"
import type { ShotLook } from "@/src/sim/shots"
import { disc } from "../foes/pieces"
import { ringOf } from "../gear/look"
import type { Glass } from "../glass/paintPart"
import { ellipse } from "../glass/shapes"
import { skittle } from "../gear/sets/skittleAlley"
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

/** A ring of the last fair, wound with a ribbon. */
const quoit: Glass = [
  {
    points: [...ringOf(0, 0, 21, 9)],
    colors: ["#ff9fd0", "#fff6e0"],
    light: 1.5,
    outer: 4,
    cut: (x, y) => Math.floor(((Math.atan2(y, x) + 7) * 4) / Math.PI) % 2,
  },
]

/** An old shoe of the war horse, thicker at its toe, with its nails still in. */
const horseshoe: Glass = [
  {
    points: [
      -16, -26, 4, -27, 21, -16, 27, 0, 21, 16, 4, 27, -16, 26, -18, 13, 0, 13,
      10, 6, 12, 0, 10, -6, 0, -13, -18, -13,
    ],
    colors: ["#ffcf4a", "#ffe07a", "#f0b035"],
    light: 1.5,
    outer: 4.5,
    cut: (x, y) => (x > 6 && Math.abs(y) < 15 ? 1 : y < 0 ? 0 : 2),
  },
]

/** A wave that rolls along the floor, with foam at its crest. */
const surf: Glass = [
  {
    points: [
      -96, 0, -66, -14, -40, -40, -24, -74, 6, -92, 38, -84, 52, -62, 40, -54,
      24, -60, 12, -48, 18, -22, 44, 0,
    ],
    colors: ["#2f8fc8", "#46b8cc", "#7ae0dc"],
    light: 1.25,
    outer: 5.5,
    inner: 3,
    cut: (x, y) =>
      Math.max(0, Math.min(2, Math.floor((x - y * 0.8 + 60) / 46))),
  },
  {
    points: [
      -26, -72, -14, -90, 8, -102, 38, -94, 58, -72, 58, -54, 46, -50, 38, -64,
      18, -74, 0, -70, -14, -60,
    ],
    colors: ["#f4fffc", "#d4f8f4"],
    light: 1.5,
    outer: 4.5,
    cut: (x) => (x < 12 ? 0 : 1),
  },
]

/** Painted ahead of time, as each may come with any swing. */
export const gearShotGlass = [horseshoe, letter, penny, quoit, skittle, surf]

export const gearShots = {
  horseshoe() {
    const view = withHalo(horseshoe, FRIENDLY)
    return {
      view,
      draw(_, age) {
        view.rotation = age * 0.42
      },
    }
  },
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
  quoit() {
    const view = withHalo(quoit, FRIENDLY)
    return {
      view,
      draw(shot, age) {
        // It lies nearly flat, and wobbles as it turns.
        view.rotation = Math.sign(shot.vx) * (0.16 + 0.1 * Math.sin(age * 0.5))
        view.scale.set(1.35, 0.72 + 0.14 * Math.sin(age * 0.37))
      },
    }
  },
  skittle() {
    const view = withHalo(skittle, FRIENDLY)
    view.scale.set(0.42)
    return {
      view,
      draw(shot, age) {
        // Head over heels, the way that it goes.
        view.rotation = age * 0.5 * Math.sign(shot.vx)
      },
    }
  },
  surf() {
    const view = new Container()
    const inner = withHalo(surf, FRIENDLY)
    view.addChild(inner)
    return {
      view,
      draw(shot, age) {
        const grown = Math.min(1, 0.4 + age / 10)
        const left = shot.lasts ? (shot.lasts - age) / 12 : 1
        const roll = Math.sin(age * 0.4) * 0.07
        const low = Math.max(0.05, Math.min(1, left))
        inner.y = shot.height / 2
        inner.skew.x = -roll
        inner.scale.set(
          Math.sign(shot.vx) * 0.95,
          0.95 * grown * low * (1 + roll),
        )
      },
    }
  },
} satisfies Partial<Record<ShotLook, () => ShotView>>
