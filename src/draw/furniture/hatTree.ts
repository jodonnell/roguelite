import { Container } from "pixi.js"
import { HOOKS } from "@/src/sim/furniture/hatTree"
import { line, wash } from "../glass/brush"
import { lampEye } from "../glass/gaze"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse, limb } from "../glass/shapes"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"
import { GILT, MILK, TIMBER } from "../secrets/paint"

const TOP = HOOKS[HOOKS.length - 1] + 26

/** A tree that a carpenter talked into standing indoors. */
const tree: Glass = [
  {
    points: limb(
      [0, 0, 3, -110, -3, -230, 2, -340, 0, -TOP],
      [15, 11, 9, 8, 6],
    ),
    colors: ["#b8785a", "#a86a50", "#c48664"],
    light: 0.95,
    outer: 5,
    inner: 2.4,
    cut: (_, y) => Math.floor(-y / 78),
    painted: {
      ...TIMBER,
      strokes: [
        line([-3, -10, 0, -120, -5, -230], 2.2, { strength: 0.6 }),
        wash([-8, -10, -5, -200], 7, 0.35),
      ],
    },
  },
  {
    points: [-46, 2, -30, -11, -12, -28, 12, -28, 30, -11, 46, 2, 0, -5],
    colors: ["#a86a50", "#b8785a"],
    light: 0.9,
    outer: 4.6,
    painted: TIMBER,
  },
  ...HOOKS.flatMap((high) =>
    [-1, 1].flatMap((way) => [
      {
        points: limb(
          [0, -high + 26, way * 18, -high + 24, way * 34, -high + 6],
          [6, 5, 4],
        ),
        colors: ["#c48664"],
        light: 0.95,
        outer: 4,
        painted: TIMBER,
      },
      {
        points: ellipse(way * 35, -high + 3, 6.5, 6.5, 12),
        colors: ["#ffd564"],
        light: 1.05,
        outer: 3.4,
        painted: GILT,
      },
    ]),
  ),
  // There is one leaf left on it, out of habit.
  {
    points: [3, -TOP + 2, 12, -TOP - 16, 30, -TOP - 20, 20, -TOP - 4],
    colors: ["#7ac88a"],
    light: 1,
    outer: 3.6,
    painted: {
      deep: "#1c5a5c",
      high: "#e0ffb0",
      strokes: [line([5, -TOP, 26, -TOP - 17], 2)],
    },
  },
]
/** Around the middle of its brim. Somebody small lives under it. */
const hat: Glass = [
  {
    points: [-23, 2, -25, -20, -20, -40, 0, -36, 20, -41, 25, -20, 23, 2],
    colors: ["#5a4ab0", "#6a58c4", "#4c3e9c"],
    light: 1,
    outer: 5,
    inner: 2.2,
    cut: (x) => (x < -9 ? 0 : x < 10 ? 1 : 2),
    painted: {
      deep: "#1c1060",
      high: "#d0c0ff",
      round: 12,
      strokes: [line([-17, -36, 0, -32, 17, -36], 2.4)],
    },
  },
  {
    points: [-25, -3, -26, -15, 0, -11, 26, -15, 25, -3, 0, 1],
    colors: OPAL,
    light: 1.25,
    outer: 3.6,
    inner: 2,
    cut: (x) => Math.floor((x + 60) / 11),
    painted: MILK,
  },
  {
    points: [-44, 1, -30, -5, 0, -1, 30, -5, 44, 1, 30, 11, 0, 13, -30, 11],
    colors: ["#5a4ab0", "#6a58c4"],
    light: 1,
    outer: 5,
    painted: { deep: "#1c1060", high: "#d0c0ff", round: 8 },
  },
]
/** What peeps out from under the brim, and holds on to the wood. */
const peeps: Glass = [-1, 1].flatMap((way) =>
  lampEye(
    {
      x: way * 11,
      y: 17,
      size: 6.5,
      color: "#ffcf5c",
      high: "#fff6c4",
      inward: way < 0 ? 1 : -1,
      dark: "#2c1860",
    },
    "wide",
  ),
)
const claw: Glass = [
  {
    points: limb([0, 0, 6, 10, 3, 19], [4, 3.6, 3]),
    colors: ["#ffb868"],
    light: 1.05,
    outer: 3.2,
    painted: GILT,
  },
]

export const hatTree = secretLook({
  glasses: [tree, hat, peeps, claw],
  create(piece) {
    const halo = createHalo(hat, 32)
    halo.blendMode = "add"
    const eyes = createPart(peeps).view
    const claws = [-1, 1].map((way) => {
      const one = createPart(claw).view
      one.position.set(way * 26, 8)
      one.scale.x = -way
      return one
    })
    const whole = new Container({
      children: [halo, eyes, ...claws, createPart(hat).view],
    })
    const wood = createPart(tree).view
    const view = new Container({ children: [wood, whole] })
    view.position.set(piece.x, piece.y)
    const heightNow = () => HOOKS[Math.min(piece.length, HOOKS.length - 1)]
    let high = heightNow()
    let was = high
    let hop = 0
    let peep = 1
    return {
      view,
      trembling: [wood],
      told({ what }) {
        if (what === "hops") hop = 1
      },
      step({ hero }) {
        was = high
        const by = piece.state === "climbs" ? 0.07 : 0.24
        high += (heightNow() - high) * by
        hop *= 0.9
        // It hides its eyes from who comes near, and thinks that this is enough.
        const isNear = Math.abs(hero.x - piece.x) < 150
        peep += (Number(!isNear) - peep) * 0.12
      },
      draw({ step }, alpha) {
        const time = step + alpha
        const isTaken = piece.state === "taken"
        whole.visible = !isTaken
        const climbs = piece.state === "climbs" && piece.steps < 60
        whole.y =
          -(was + (high - was) * alpha) - Math.sin(hop * Math.PI) * 24 - 4
        whole.rotation =
          Math.sin(time / 31) * 0.04 +
          (climbs ? Math.sin(piece.steps * 0.5) * 0.14 : 0) +
          Math.sin(hop * 9) * hop * 0.3
        eyes.y = -16 * (1 - peep)
        claws.forEach((one, i) => {
          one.rotation = climbs ? Math.sin(piece.steps * 0.5 + i * 3) * 0.7 : 0
        })
        halo.tint = opalTint(time)
        halo.alpha = 0.3
      },
      lights: () =>
        piece.state === "taken"
          ? []
          : [opalLight(piece.x, piece.y - high, 0.36, piece.steps, 300)],
    }
  },
})
