import { withEyes } from "./dimmed"
import { Container } from "pixi.js"
import { DRUM, DRUM_BEATS } from "@/src/sim/furniture/sleepyDrum"
import { fan } from "../glass/cuts"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse, limb } from "../glass/shapes"
import { createSpring } from "../spring"
import { line, wash } from "../glass/brush"
import { lampEye } from "../glass/gaze"
import { GILT, MILK, PLINTH } from "../secrets/paint"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"

const W = DRUM.width / 2
const H = DRUM.height
const EYE = { apart: 37, y: -H * 0.44, size: 14 }

const barrel: Glass = [
  {
    points: [
      -W + 9,
      0,
      -W,
      -H * 0.4,
      -W + 5,
      -H + 9,
      W - 5,
      -H + 9,
      W,
      -H * 0.4,
      W - 9,
      0,
    ],
    colors: ["#7a50b8"],
    light: 0.95,
    outer: 5.5,
    painted: {
      ...PLINTH,
      round: 28,
      strokes: [wash([-W, -H + 22, 0, -H + 26, W, -H + 22], 10, 0.6)],
    },
  },
  // The skin, which is what one bounces on
  {
    points: ellipse(0, -H + 8, W + 4, 12, 26),
    colors: OPAL,
    light: 1.15,
    outer: 5,
    inner: 2.2,
    cut: fan(0, -H + 8, 9),
    painted: MILK,
  },
  {
    points: limb([-W + 8, -7, 0, -2, W - 8, -7], [5, 6, 5]),
    colors: ["#ffd564", "#ffc23e"],
    light: 1.05,
    outer: 4,
    painted: GILT,
  },
]
const eye = {
  x: 0,
  y: 0,
  size: EYE.size,
  color: "#ffcf5c",
  high: "#fff6c4",
  inward: 1,
  dark: "#2c1454",
  hasLash: true,
} as const
/** A heavy lid, with its lashes. */
const asleep: Glass = [
  {
    points: ellipse(0, 0, EYE.size, EYE.size * 0.9, 16),
    colors: ["#b48ae4"],
    light: 1.05,
    outer: 3.6,
    painted: {
      ...PLINTH,
      strokes: [
        line([-10, 1, 0, 8, 10, 1], 4, { width: [3, 4.4, 3] }),
        line([-6, 5, -8, 9], 2.4, { width: [2.4] }),
        line([6, 5, 8, 9], 2.4, { width: [2.4] }),
      ],
    },
  },
]
const awake = lampEye(eye, "wide")
/** What it says in its sleep. */
const snore: Glass = [
  {
    points: [
      -12, -13, 12, -13, 12, -6, -2, 6, 12, 6, 12, 13, -13, 13, -13, 6, 1, -6,
      -12, -6,
    ],
    colors: OPAL,
    isSharp: true,
    light: 1.1,
    outer: 3,
  },
]
const SNORES = 3
const SNORE_STEPS = 150

export const sleepyDrum = withEyes(
  secretLook({
    glasses: [barrel, asleep, awake, snore],
    create(piece) {
      const halo = createHalo(barrel.slice(1, 2), 34)
      halo.blendMode = "add"
      const eyes = Array.from({ length: DRUM_BEATS }, (_, i) => {
        const shut = createPart(asleep).view
        const open = createPart(awake).view
        const eye = new Container({ children: [shut, open] })
        eye.position.set((i - (DRUM_BEATS - 1) / 2) * EYE.apart, EYE.y)
        return { eye, shut, open }
      })
      const body = new Container({
        children: [
          halo,
          createPart(barrel).view,
          ...eyes.map(({ eye }) => eye),
        ],
      })
      const breaths = Array.from(
        { length: SNORES },
        () => createPart(snore).view,
      )
      const view = new Container({ children: [body, ...breaths] })
      view.position.set(piece.x, piece.y)
      const squash = createSpring(0, { stiffness: 0.16, damping: 0.8 })
      let deep = 1
      return {
        view,
        step() {
          squash.step(0)
          const isAsleep = piece.length === 0
          deep += (Number(isAsleep) - deep) * (isAsleep ? 0.02 : 0.3)
        },
        told({ what }) {
          if (what === "beats") squash.kick(-0.11)
          if (what === "grunts") squash.kick(0.05)
        },
        draw({ step }, alpha) {
          const time = step + alpha
          const breath = Math.sin(time / 24) * 0.035 * deep
          const tall = 1 + breath + squash.now()
          body.scale.set(2 - tall, tall)
          const count = piece.state === "awake" ? DRUM_BEATS : piece.length
          eyes.forEach(({ shut, open }, i) => {
            open.visible = i < count
            shut.visible = !open.visible
          })
          breaths.forEach((one, i) => {
            const age = (time / SNORE_STEPS + i / SNORES) % 1
            one.position.set(
              34 + age * 46 + Math.sin(age * 9) * 9,
              -H - 14 - age * 96,
            )
            one.scale.set(0.35 + age * 0.75)
            one.rotation = Math.sin(age * 7) * 0.24
            one.alpha = Math.sin(age * Math.PI) * deep
          })
          halo.tint = opalTint(time)
          halo.alpha = 0.12 + (count / DRUM_BEATS) * 0.4
        },
        lights: () => [
          opalLight(
            piece.x,
            piece.y - H,
            0.2 + (piece.length / DRUM_BEATS) * 0.7,
            piece.steps,
            330,
          ),
        ],
      }
    },
  }),
)
