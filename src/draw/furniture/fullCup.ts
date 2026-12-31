import { Container } from "pixi.js"
import { CUP_HIGH, TEA } from "@/src/sim/furniture/fullCup"
import { mix } from "../between"
import { line, wash } from "../glass/brush"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"
import { CHINA, GILT, MILK, TIMBER } from "../secrets/paint"

const CUP_TALL = 40
const TOP = -(CUP_HIGH - CUP_TALL)

/** A small round table with one leg. Its top is where a cup stands. */
const table: Glass = [
  {
    points: limb([0, TOP + 8, 0, -12], [6, 7]),
    colors: ["#a8644e", "#94543f"],
    light: 0.9,
    outer: 4,
    painted: TIMBER,
  },
  {
    points: [-26, 2, -18, -9, 0, -15, 18, -9, 26, 2, 12, -1, 0, -5, -12, -1],
    colors: ["#a8644e"],
    light: 0.9,
    outer: 4,
    painted: TIMBER,
  },
  {
    points: ellipse(0, TOP + 5, 40, 8, 26),
    colors: ["#c9805c", "#b87050"],
    light: 1,
    outer: 4.4,
    painted: {
      ...TIMBER,
      strokes: [line([-30, TOP + 5, 0, TOP + 9, 30, TOP + 5], 2)],
    },
  },
]
/** What was put there for the cup, with its own light: one sees what is missing. */
const dish: Glass = [
  {
    points: ellipse(0, TOP - 1, 31, 7, 24),
    colors: ["#dfe8ff", "#c8d4fa"],
    light: 1.05,
    outer: 4,
    painted: CHINA,
  },
  {
    points: ellipse(0, TOP - 2, 13, 3, 18),
    colors: [OPAL[0], OPAL[1]],
    light: 1.3,
    outer: 2.4,
    cut: (x) => (x < 0 ? 0 : 1),
    painted: MILK,
  },
]
/** It stands on 0. No handle: that broke off long ago. */
const cup: Glass = [
  {
    points: [
      -13, 0, -22, -8, -29, -22, -31, -36, 31, -36, 29, -22, 22, -8, 13, 0,
    ],
    colors: ["#eef2ff", "#d5dffc", "#f7f4ff"],
    light: 1.08,
    outer: 5,
    inner: 2.2,
    cut: (x) => (x < -10 ? 0 : x < 12 ? 1 : 2),
    painted: {
      ...CHINA,
      strokes: [
        line([-28, -25, 0, -21, 28, -25], 3, { paint: "#5a7ad0" }),
        wash([-20, -14, -12, -4], 7, 0.4),
      ],
    },
  },
  {
    points: ellipse(33, -22, 6, 5, 10),
    colors: ["#eef2ff"],
    light: 0.95,
    outer: 4,
    painted: CHINA,
  },
]
/** Fuller than full: it stands over the rim. Its top is at 0. */
const tea: Glass = [
  {
    points: [-28, 4, -20, -5, 0, -8, 20, -5, 28, 4, 0, 9],
    colors: [OPAL[3], "#ffb868", OPAL[3]],
    light: 1.35,
    outer: 3.4,
    inner: 1.6,
    cut: (x) => (x < -8 ? 0 : x < 12 ? 1 : 2),
    painted: { ...MILK, deep: "#c06a4a" },
  },
]
/** One on the side of the cup for each third that is left. */
const drop: Glass = [
  {
    points: [0, -8, 5, -1, 4, 5, 0, 7, -4, 5, -5, -1],
    colors: ["#ffa850"],
    light: 1.4,
    outer: 2.6,
    painted: { ...MILK, deep: "#c05a3a" },
  },
]
const curl: Glass = [
  {
    points: limb([0, 0, 7, -10, -5, -21, 4, -33], [2, 3.4, 3, 1]),
    colors: ["#fff4e0"],
    light: 1,
    outer: 0,
  },
]
const crumb: Glass = [
  {
    points: box(-9, TOP - 16, 18, 12),
    colors: ["#ffd98a", "#f5b85a"],
    light: 1,
    outer: 3,
    painted: GILT,
  },
]

/** It stands so high over the head, on whatever is worn there. */
const RIDES = 13
/** How much lower the tea stands for each third that is gone. */
const SINKS = 8

export const fullCup = secretLook({
  glasses: [table, cup, tea, drop, curl],
  create(piece) {
    const stand = createPart(table).view
    const inside = createPart(tea).view
    const curls = [-9, 10].map((x) => {
      const one = createPart(curl).view
      one.position.set(x, -CUP_TALL - 6)
      return one
    })
    const drops = [-14, 0, 14].map((x) => {
      const one = createPart(drop).view
      one.position.set(x, -13)
      return one
    })
    const halo = createHalo(tea, 30)
    halo.blendMode = "add"
    halo.y = 0
    const glow = new Container({ children: [halo] })
    glow.y = -CUP_TALL + 4
    const whole = new Container({
      children: [glow, inside, createPart(cup).view, ...drops, ...curls],
    })
    const view = new Container({ children: [stand, whole] })
    const front = new Container()
    let tilt = 0
    let wasTilt = 0
    let speed = 0
    let slops = 0
    return {
      view,
      front,
      trembling: [whole],
      told({ what }) {
        if (what === "spills" || what === "empty") slops = 1
        if (what === "takes") slops = 0.4
      },
      step({ hero }) {
        // It leans against the way that one runs, and swings back.
        const goal = piece.state === "carried" ? hero.vx * -0.012 : 0
        wasTilt = tilt
        speed = (speed + (goal - tilt) * 0.09) * 0.9
        tilt += speed
        slops *= 0.93
      },
      draw({ step }, alpha) {
        const time = step + alpha
        const isCarried = piece.state === "carried"
        // On the head, it is before whatever is worn there.
        const parent = isCarried ? front : view
        if (whole.parent !== parent) parent.addChild(whole)
        stand.position.set(piece.homeX, piece.homeY)
        const [x, y] = [
          mix(piece.wasX, piece.x, alpha),
          mix(piece.wasY, piece.y, alpha),
        ]
        const isFar = Math.abs(piece.x - piece.wasX) > 200
        whole.position.set(
          isFar ? piece.x : x,
          (isFar ? piece.y : y) + (isCarried ? -RIDES : TOP - 4),
        )
        whole.visible = piece.state !== "back"
        whole.rotation =
          mix(wasTilt, tilt, alpha) + Math.sin(time * 0.7) * slops * 0.28
        const gone = TEA - piece.spin
        drops.forEach((one, i) => {
          one.visible = i < piece.spin
        })
        inside.y = -CUP_TALL + 6 + gone * SINKS
        inside.visible = gone < 2
        inside.rotation = -whole.rotation * 1.6
        inside.scale.x = 1 - gone * 0.1
        curls.forEach((one, i) => {
          const part = (time / 80 + i * 0.5) % 1
          one.y = -CUP_TALL - 4 - part * 20
          one.alpha = Math.sin(part * Math.PI) * 0.6 * (piece.spin / TEA)
          one.scale.x = Math.sin(time / 17 + i * 2)
        })
        halo.tint = opalTint(time)
        halo.alpha = (0.3 * piece.spin) / TEA
      },
      lights: () => [
        opalLight(piece.x, piece.y - CUP_HIGH, 0.32, piece.steps, 260),
      ],
    }
  },
})

export const saucer = secretLook({
  glasses: [table, dish, crumb],
  create(piece) {
    const halo = createHalo(dish.slice(1), 34)
    halo.blendMode = "add"
    const biscuit = createPart(crumb).view
    biscuit.position.set(24, 4)
    const view = new Container({
      children: [createPart(table).view, halo, createPart(dish).view, biscuit],
    })
    view.position.set(piece.x, piece.y)
    return {
      view,
      draw({ step }, alpha) {
        const time = step + alpha
        const isServed = piece.state === "served"
        halo.tint = opalTint(time)
        // It beckons while it is empty.
        halo.alpha = isServed ? 0.1 : 0.4 + Math.sin(time / 16) * 0.2
        // Somebody has had a bite of it by then.
        biscuit.scale.x = isServed ? 0.6 : 1
      },
      lights: () => [
        opalLight(piece.x, piece.y - CUP_HIGH, 0.3, piece.steps, 240),
      ],
    }
  },
})
