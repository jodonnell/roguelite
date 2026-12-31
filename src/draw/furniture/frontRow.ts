import { Container } from "pixi.js"
import { TRICKS_ASKED } from "@/src/sim/furniture/frontRow"
import { isPeaceful } from "@/src/sim/secrets/secret"
import { line, ring, wash } from "../glass/brush"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"
import { GILT, MILK, TIMBER } from "../secrets/paint"

const FEATHER = { deep: "#241058", high: "#b8a0ff", round: 14, hatch: 0.1 }

/** The back of a seat, whose upper edge is at 0. All of it is before the stage. */
const seat: Glass = [
  {
    points: [-58, 74, -58, 14, -46, 2, 0, -5, 46, 2, 58, 14, 58, 74],
    colors: ["#3c6a9c", "#467aae", "#345e8c"],
    light: 0.9,
    outer: 5,
    inner: 2.4,
    cut: (x) => Math.floor((x + 90) / 38),
    painted: {
      deep: "#14205c",
      high: "#a0d8ff",
      round: 12,
      strokes: [
        ...[-30, 0, 30].map((x) => line(ring(x, 26, 4), 2.4)),
        ...[-15, 15].map((x) => line(ring(x, 48, 4), 2.4)),
      ],
    },
  },
  {
    points: limb([-60, 16, -46, 0, 0, -8, 46, 0, 60, 16], [5, 6, 6]),
    colors: ["#ffd564", "#ffc23e"],
    light: 0.98,
    outer: 4,
    painted: GILT,
  },
]
/** An owl of a certain age, from behind, with its neck at 0. */
const shoulders: Glass = [
  {
    points: [-48, 40, -44, 10, -26, -6, 0, -10, 26, -6, 44, 10, 48, 40],
    colors: ["#6a5ab8", "#5a4ca8", "#7a6ac8"],
    light: 0.95,
    outer: 5,
    inner: 2.4,
    cut: (x, y) => Math.floor((y + 60) / 17) * 9 + Math.floor((x + 200) / 26),
    painted: FEATHER,
  },
  {
    points: limb([-30, 0, 0, 8, 30, 0], [8, 10, 8]),
    colors: ["#f4e4ff", "#e4d0fa"],
    light: 1,
    outer: 4,
    painted: { deep: "#8a6ac0", high: "#ffffff", round: 7 },
  },
]
const head: Glass = [
  {
    points: [
      -32, -2, -37, -26, -38, -58, -24, -46, 0, -50, 24, -46, 38, -58, 37, -26,
      32, -2, 0, 8,
    ],
    colors: ["#7a6ac8", "#6a5ab8", "#8a7ad8"],
    light: 0.98,
    outer: 5,
    inner: 2.2,
    cut: (x) => (x < -13 ? 0 : x < 13 ? 1 : 2),
    painted: {
      ...FEATHER,
      strokes: [
        ...[-34, -20, -8].map((y) =>
          line([-22, y, -11, y + 7, 0, y, 11, y + 7, 22, y], 2.4),
        ),
        wash([-24, -8, 0, 0, 24, -8], 9, 0.35),
      ],
    },
  },
  // A comb, put in for the evening
  {
    points: [-15, -46, -10, -62, 0, -67, 10, -62, 15, -46, 0, -42],
    colors: OPAL,
    light: 1.3,
    outer: 3.8,
    inner: 2,
    cut: (x) => Math.floor((x + 40) / 7),
    painted: MILK,
  },
]
/** From the shoulder at 0, with a glove at its end. */
const arm: Glass = [
  {
    points: limb([0, 0, 10, -22, 2, -44], [11, 9, 7]),
    colors: ["#6a5ab8", "#7a6ac8"],
    light: 0.96,
    outer: 4.4,
    cut: (_, y) => Math.floor(-y / 20),
    painted: FEATHER,
  },
  {
    points: ellipse(0, -52, 10, 12, 14),
    colors: ["#fff4e4"],
    light: 1.1,
    outer: 4,
    painted: { deep: "#a080c0", high: "#ffffff", round: 7 },
  },
]
/** Held up at an eye, with a stick. */
const glasses: Glass = [
  {
    points: limb([0, 20, 0, 0], [3, 3]),
    colors: ["#ffc23e"],
    light: 1,
    outer: 3,
    painted: GILT,
  },
  {
    points: box(-13, -13, 26, 14),
    colors: ["#ffd564", "#ffc23e"],
    light: 1.05,
    outer: 3.6,
    cut: (x) => (x < 0 ? 0 : 1),
    painted: GILT,
  },
]
/** What it counts the tricks with: a flower for each, laid ready on the rail. */
const rose: Glass = [
  {
    points: limb([0, 0, 3, 13, 0, 25], [2, 2, 1.6]),
    colors: ["#6ac088"],
    light: 0.95,
    outer: 2.8,
    painted: { deep: "#1c5a5c", high: "#d0ffb0" },
  },
  {
    points: ellipse(0, -5, 9, 9, 10),
    colors: [OPAL[1], OPAL[3]],
    light: 1.25,
    outer: 3.4,
    inner: 1.8,
    cut: (x, y) => (x + y < -5 ? 0 : 1),
    painted: { ...MILK, strokes: [line([-4, -7, 1, -2, 5, -8], 2)] },
  },
]
const rail: Glass = [
  {
    points: box(-74, 0, 148, 13),
    colors: ["#b8785a", "#a86a50"],
    isSharp: true,
    light: 0.95,
    outer: 4.4,
    cut: (x) => Math.floor((x + 90) / 50),
    painted: TIMBER,
  },
]

/** How far the edge of the seat is under the floor of the stage. */
const DEEP = 60

export const frontRow = secretLook({
  glasses: [seat, shoulders, head, arm, glasses, rose, rail],
  create(piece) {
    const skull = createPart(head).view
    const halo = createHalo(head.slice(1), 26)
    halo.blendMode = "add"
    const crown = new Container({ children: [halo, skull] })
    crown.y = -6
    const arms = [-1, 1].map((way) => {
      const one = createPart(arm).view
      one.position.set(way * 36, 6)
      one.scale.x = way
      return one
    })
    const lens = createPart(glasses).view
    const owl = new Container({
      children: [createPart(shoulders).view, crown, ...arms],
    })
    arms[1].addChild(lens)
    lens.position.set(-2, -66)
    const flowers = Array.from({ length: TRICKS_ASKED }, (_, i) => {
      const one = createPart(rose).view
      one.x = 78 + i * 20
      return one
    })
    const chair = createPart(seat).view
    chair.y = 26
    const front = new Container({
      children: [owl, chair, ...flowers],
    })
    front.position.set(piece.x, piece.y + DEEP)
    let look = 0
    let claps = 0
    let rises = 0
    /** It has paid for a seat, and not for a fight: then it is under it. */
    let ducks = 0
    return {
      view: new Container(),
      front,
      told({ what }) {
        if (what === "claps") claps = 1
      },
      step(run) {
        const { hero } = run
        ducks += (Number(!isPeaceful(run)) - ducks) * 0.14
        const turn = Math.max(-1, Math.min(1, (hero.x - piece.x) / 300))
        look += (turn - look) * 0.08
        claps = Math.max(0, claps - 1 / 55)
        const goal = piece.state === "cheers" && piece.steps < 200 ? 1 : 0
        rises += (goal - rises) * 0.09
      },
      draw({ step }, alpha) {
        const time = step + alpha
        const { state, steps } = piece
        const yawns =
          state === "yawns" ? Math.sin(Math.min(1, steps / 70) * Math.PI) : 0
        const isLoud = claps > 0 || rises > 0.3
        const beat = Math.sin(time * 0.62)
        owl.y = ducks * 66 - rises * 24 + (isLoud ? Math.abs(beat) * -4 : 0)
        crown.x = look * 11
        crown.rotation = look * 0.13 + yawns * 0.34
        crown.y = -6 + yawns * 9 + Math.sin(time / 37) * 1.5
        // Clapping: both arms up, and to the middle and back
        arms.forEach((one, i) => {
          const way = i ? 1 : -1
          // The one on the right holds the glasses beside its head.
          const rests = i ? 0.34 + look * 0.1 + yawns * 0.4 : -0.2
          one.rotation = isLoud ? way * (0.2 + beat * 0.36) : rests
          one.y = isLoud ? -12 - rises * 8 : i ? 8 : 40
        })
        lens.visible = !isLoud && yawns < 0.2
        flowers.forEach((one, i) => {
          const isDone = i < piece.met.length
          one.alpha = 1
          one.y = isDone ? 0 : 30
          one.tint = isDone ? "#ffffff" : "#6a5c98"
          one.rotation = isDone ? Math.sin(time / 21 + i) * 0.12 : 0.25
          // In the end they are on their way to the stage.
          one.visible = state !== "cheers" || steps < 8
        })
        halo.tint = opalTint(time)
        halo.alpha = isLoud ? 0.6 : 0.34
      },
      lights: () => [opalLight(piece.x, piece.y + 10, 0.36, piece.steps, 300)],
    }
  },
})
