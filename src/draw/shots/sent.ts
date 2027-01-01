import { Container } from "pixi.js"
import { line, spot, wash } from "../glass/brush"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse } from "../glass/shapes"
import { oval } from "../things/shapes"
import { SCALE, shotGlass, type ShotView, turnAhead } from "./shotView"

/* What the hero sends, or its things do. */

/** A swing with nobody behind it, which flies to the right. */
const charm: Glass = [
  {
    points: [
      -26, -72, 8, -56, 32, -26, 40, 0, 32, 26, 8, 56, -26, 72, -2, 34, 6, 0,
      -2, -34,
    ],
    colors: ["#a8dcff"],
    light: 1.6,
    outer: 4,
    painted: {
      deep: "#4a78f0",
      high: "#ffffff",
      round: 14,
      strokes: [
        line([-12, -58, 14, -34, 25, 0, 14, 34, -12, 58], 5, {
          paint: "#ffffff",
        }),
      ],
    },
  },
]

const firefly: Glass = [
  {
    points: ellipse(-4, 0, 17, 13),
    colors: ["#c8f05a"],
    light: 1.75,
    outer: 4,
    painted: {
      deep: "#4ab03a",
      high: "#ffffc0",
      relief: 0.6,
      strokes: [
        wash([-8, 0, -4, 0], 12, 0.8, "#ffffe0"),
        line([2, -13, 6, 0, 2, 13], 2.6, { strength: 0.7 }),
      ],
    },
  },
  {
    points: ellipse(15, -2, 9, 9),
    colors: ["#5a7a3a"],
    outer: 4,
    painted: { deep: "#1c2050", high: "#d8f090", round: 8 },
  },
]

const wing: Glass = [
  {
    points: [0, 0, -16, -14, -24, -36, -8, -34, 6, -14],
    colors: ["#d8f4e8"],
    light: 1.3,
    outer: 3,
    painted: {
      deep: "#7aa0e0",
      high: "#ffffff",
      strokes: [line([0, -4, -8, -18, -15, -32], 1.8, { strength: 0.6 })],
    },
  },
]

/** A dollop, with a pea and a piece of carrot in it. */
const soup: Glass = [
  {
    points: [
      -62, 4, -34, -14, -14, -26, 12, -30, 32, -14, 34, 8, 18, 26, -8, 28, -30,
      16,
    ],
    colors: ["#f08a24"],
    light: 1.45,
    painted: {
      deep: "#b8402a",
      high: "#fff08a",
      round: 20,
      strokes: [
        spot(oval(12, -9, 8, 7), "#4f8f1c"),
        spot(oval(-9, 9, 8, 6), "#fff0b0"),
        line([-46, 2, -26, -8, -8, -16], 3, { paint: "light" }),
      ],
    },
  },
]

/** What flies off a sharp edge: a long star. */
const spark: Glass = [
  {
    points: [-44, 0, -8, -7, 2, -24, 9, -7, 34, 0, 9, 7, 2, 24, -8, 7],
    isSharp: true,
    colors: ["#ffe27a"],
    light: 1.7,
    outer: 4,
    painted: {
      deep: "#ff9a2e",
      high: "#ffffff",
      round: 8,
      strokes: [line([-34, 0, 26, 0], 4, { paint: "#ffffff" })],
    },
  },
]

/** A piece of the good china, with a part of the blue bird on it. */
const china: Glass = [
  {
    points: [-26, 14, -18, -20, 10, -24, 28, 4, 4, 22],
    isSharp: true,
    colors: ["#eef4ff"],
    light: 1.4,
    outer: 5,
    painted: {
      deep: "#8a9ad8",
      high: "#ffffff",
      round: 10,
      strokes: [
        line([-14, -14, 8, -18, 20, 2], 3.4, { paint: "#3f62d4" }),
        spot([-10, 6, -2, -6, 10, -4, 4, 8], "#3f62d4"),
      ],
    },
  },
]

export const sentShotHalos = [charm, firefly, soup, spark, china]

export const sentShotGlass = [...sentShotHalos, wing]

export const sentShots = {
  charm(glow) {
    const view = shotGlass(charm, glow)
    return {
      view,
      draw(shot, age) {
        const left = shot.lasts ? (shot.lasts - age) / 8 : 1
        view.alpha = Math.max(0, Math.min(1, left))
        const wide = Math.min(1, 0.5 + age / 8)
        view.rotation = Math.atan2(shot.vy, shot.vx)
        view.scale.set(wide, 0.7 + Math.min(0.3, age / 30))
      },
    }
  },
  soup(glow) {
    const view = shotGlass(soup, glow)
    return {
      view,
      draw(shot, age) {
        turnAhead(view, shot)
        const wobble = Math.sin(age * 0.7) * 0.12
        view.scale.set(SCALE * (1 + wobble), SCALE * (1 - wobble))
      },
    }
  },
  spark(glow) {
    const view = shotGlass(spark, glow)
    return {
      view,
      draw(shot, age) {
        turnAhead(view, shot)
        view.scale.set(SCALE * 1.15, SCALE * (0.9 + 0.3 * Math.sin(age * 1.9)))
      },
    }
  },
  china(glow) {
    const view = shotGlass(china, glow)
    return {
      view,
      draw(shot, age) {
        view.rotation = age * 0.3 * (Math.sign(shot.vx) || 1)
        view.scale.set(SCALE)
      },
    }
  },
  firefly(glow) {
    const wings = [createPart(wing).view, createPart(wing).view]
    const view = new Container({
      children: [wings[0], shotGlass(firefly, glow), wings[1]],
    })
    return {
      view,
      draw(shot, age) {
        turnAhead(view, shot)
        const isBack = Math.cos(view.rotation) < 0
        view.scale.set(SCALE, isBack ? -SCALE : SCALE)
        wings.forEach((one, i) => {
          one.position.set(-2, -8)
          one.rotation = Math.sin(age * 1.4 + i) * 0.6 - i * 0.4
        })
      },
    }
  },
} satisfies Record<string, (glow: string) => ShotView>
