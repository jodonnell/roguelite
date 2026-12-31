import { Container } from "pixi.js"
import { CLOCK_HIGH, VISITS } from "@/src/sim/furniture/guestClock"
import { line, ring, spot, wash } from "../glass/brush"
import { fan } from "../glass/cuts"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"
import { GILT, MILK, TIMBER } from "../secrets/paint"

const R = 44

/** A little house for a clock, around the middle of its dial. */
const house: Glass = [
  {
    points: [-58, 54, -58, -40, 0, -98, 58, -40, 58, 54],
    colors: ["#a8644e", "#b8785a", "#94543f"],
    isSharp: true,
    light: 0.92,
    outer: 5.5,
    inner: 2.4,
    cut: (x) => Math.floor((x + 100) / 30),
    painted: { ...TIMBER, round: 14 },
  },
  {
    points: [-76, -34, 0, -112, 76, -34, 62, -26, 0, -88, -62, -26],
    colors: ["#5a7ac8", "#6a8ad8", "#4e6cb8"],
    isSharp: true,
    light: 0.98,
    outer: 5,
    inner: 2.2,
    cut: (x) => Math.floor((x + 100) / 25),
    painted: { deep: "#1c2470", high: "#d0e4ff", round: 7 },
  },
  {
    points: ellipse(0, 0, R, R, 36),
    colors: ["#fff4d8", "#ffeabc", "#fff8e8"],
    light: 1.02,
    outer: 5,
    inner: 1.8,
    cut: fan(0, 0, 3),
    painted: {
      deep: "#c08a78",
      high: "#ffffff",
      round: 12,
      // It is asleep until somebody comes: a door is all that it dreams of.
      strokes: [
        line([-17, 8, -11, 12, -5, 8], 3, { width: [1.6, 3, 1.6] }),
        line([5, 8, 11, 12, 17, 8], 3, { width: [1.6, 3, 1.6] }),
        line([-6, 23, 0, 26, 6, 23], 3, { width: [1.6, 3, 1.6] }),
      ],
    },
  },
  {
    points: box(-70, 52, 140, 13),
    colors: ["#ffd564", "#ffc23e"],
    isSharp: true,
    light: 1,
    outer: 4.4,
    painted: GILT,
  },
]
/** Eyes that are open, for the moment after somebody came in. */
const awake: Glass = [
  {
    points: ellipse(0, 9, 26, 10, 24),
    colors: ["#fff4d8"],
    light: 1.02,
    outer: 0,
    painted: {
      deep: "#c08a78",
      high: "#ffffff",
      relief: 0.3,
      strokes: [-11, 11].flatMap((x) => [
        spot(ring(x, 8, 6, 7), "#2a1440"),
        spot(ring(x + 1.6, 5, 2), "#ffffff"),
      ]),
    },
  },
]
/** Up from the middle. */
const hand: Glass = [
  {
    points: [-4, 5, -3, -22, -8, -24, 0, -36, 8, -24, 3, -22, 4, 5],
    colors: ["#6a58c4"],
    isSharp: true,
    light: 0.9,
    outer: 3.4,
    painted: { deep: "#1c1060", high: "#d0c0ff" },
  },
]
/** One of its three hours: somebody at a door. */
const hour: Glass = [
  {
    points: ellipse(0, 0, 11, 11, 18),
    colors: OPAL,
    light: 1.35,
    outer: 3.6,
    inner: 1.6,
    cut: fan(0, 0, 5),
    painted: MILK,
  },
]
const blank: Glass = [
  {
    points: ellipse(0, 0, 11, 11, 18),
    colors: ["#8a78b8"],
    light: 0.8,
    outer: 3.6,
    painted: { deep: "#3a2470", high: "#d0c0f0", round: 6 },
  },
]
const bob: Glass = [
  {
    points: limb([0, 0, 0, 46], [2.6, 2.6]),
    colors: ["#ffc23e"],
    light: 0.95,
    outer: 3,
    painted: GILT,
  },
  {
    points: ellipse(0, 54, 13, 13, 18),
    colors: ["#ffd564", "#ffc23e"],
    light: 1.05,
    outer: 4,
    cut: (x) => (x < 0 ? 0 : 1),
    painted: { ...GILT, strokes: [wash([-6, 58, 2, 62], 5, 0.4)] },
  },
]

export const guestClock = secretLook({
  glasses: [house, awake, hand, hour, blank, bob],
  create(piece) {
    const hours = Array.from({ length: VISITS }, (_, i) => {
      // The last is at the top, as twelve is on others.
      const turn = ((i + 1) / VISITS) * Math.PI * 2 - Math.PI / 2
      const lit = createPart(hour).view
      const halo = createHalo(hour, 22)
      halo.blendMode = "add"
      const one = new Container({
        children: [createPart(blank).view, halo, lit],
      })
      one.position.set(Math.cos(turn) * R, Math.sin(turn) * R)
      return { one, lit, halo }
    })
    const pointer = createPart(hand).view
    const eyes = createPart(awake).view
    const swing = createPart(bob).view
    swing.y = 60
    const body = new Container({
      children: [
        swing,
        createPart(house).view,
        eyes,
        ...hours.map(({ one }) => one),
        pointer,
      ],
    })
    const view = new Container({ children: [body] })
    view.position.set(piece.x, piece.y - CLOCK_HIGH)
    let turn = (piece.length / VISITS) * Math.PI * 2
    let speed = 0
    let shaken = 0
    return {
      view,
      told({ what }) {
        shaken = what === "strikes" ? 1 : 0.3
      },
      step() {
        const goal = (piece.length / VISITS) * Math.PI * 2
        speed = (speed + (goal - turn) * 0.12) * 0.74
        turn += speed
        shaken *= 0.97
      },
      draw({ step }, alpha) {
        const time = step + alpha
        const isDone = piece.state === "strikes"
        pointer.rotation = turn
        const looks = (piece.state === "counted" && piece.steps < 90) || isDone
        eyes.visible = looks || shaken > 0.1
        // It stands still until somebody comes, and then again.
        const goes = isDone ? 1 : looks ? 1 - piece.steps / 90 : 0
        swing.rotation = Math.sin(time * 0.1) * 0.35 * goes
        body.rotation = Math.sin(time * 1.1) * shaken * 0.07
        hours.forEach(({ lit, halo, one }, i) => {
          const isLit = i < piece.length
          lit.visible = isLit
          halo.visible = isLit || i === piece.length
          halo.tint = opalTint(time + i * 50)
          // The next one asks for somebody.
          halo.alpha = isLit ? 0.55 : 0.2 + Math.sin(time / 24) * 0.16
          one.scale.set(isLit && isDone ? 1.15 : 1)
        })
      },
      lights: () => [
        opalLight(
          piece.x,
          piece.y - CLOCK_HIGH,
          0.28 + piece.length * 0.12,
          piece.steps,
          320,
        ),
      ],
    }
  },
})
