import { withEyes } from "./dimmed"
import { Container } from "pixi.js"
import { URN } from "@/src/sim/furniture/urn"
import { partsOf, secretOf } from "@/src/sim/secrets/secret"
import { strips } from "../glass/cuts"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse, limb } from "../glass/shapes"
import { easeOut } from "../pose"
import { line } from "../glass/brush"
import { lampEye } from "../glass/gaze"
import { GILT, MILK } from "../secrets/paint"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"

const W = URN.width / 2
const H = URN.height
/** How high its lid sits. */
const RIM = H - 16

/** What tells them apart, here and in the picture: from the left to the right. */
export const POTS = [
  ["#3f78c0", "#4c88d0", "#3568ac"],
  ["#c8923a", "#d8a44c", "#b8822e"],
  ["#3f9a7a", "#4cac8a", "#35886a"],
] as const

/** A pot, whose foot is at 0. It has a face, as everybody in this house. */
export const potOf = (glaze: readonly string[], light = 0.8): Glass => [
  {
    points: [
      -W * 0.5,
      -2,
      -W * 0.94,
      -H * 0.3,
      -W,
      -H * 0.52,
      -W * 0.7,
      -RIM,
      W * 0.7,
      -RIM,
      W,
      -H * 0.52,
      W * 0.94,
      -H * 0.3,
      W * 0.5,
      -2,
    ],
    colors: [glaze[0]],
    light: light * 1.15,
    outer: 5.5,
    painted: {
      round: 24,
      hatch: 0.14,
      strokes: [
        line([-W, -H * 0.17, 0, -H * 0.12, W, -H * 0.17], 2.6, {
          strength: 0.7,
        }),
        line([W * 0.7, -H * 0.56, W * 0.74, -H * 0.4, W * 0.6, -H * 0.24], 3, {
          paint: "light",
        }),
      ],
    },
  },
  // A collar under the lid. Lower down, it would look like teeth.
  {
    points: [
      -W * 0.78,
      -RIM + 11,
      -W * 0.7,
      -RIM,
      W * 0.7,
      -RIM,
      W * 0.78,
      -RIM + 11,
    ],
    colors: OPAL,
    isSharp: true,
    light: light * 1.15,
    outer: 3,
    inner: 2,
    cut: strips(0, 21),
    painted: MILK,
  },
  // Two handles, held against its sides
  ...[-1, 1].map((way) => ({
    points: limb(
      [
        way * W * 0.86,
        -H * 0.56,
        way * (W + 9),
        -H * 0.44,
        way * W * 0.88,
        -H * 0.24,
      ],
      [4, 4.5, 3.5],
    ),
    colors: [glaze[1]],
    light: light * 1.15,
    outer: 4,
    painted: { round: 5 },
  })),
]
const lid = (glaze: readonly string[]): Glass => [
  {
    points: [-W * 0.86, 3, -W * 0.6, -11, W * 0.6, -11, W * 0.86, 3],
    colors: [glaze[0]],
    light: 1.05,
    outer: 4.5,
    painted: { round: 7 },
  },
  {
    points: ellipse(0, -15, 8, 7, 12),
    colors: ["#ffd564"],
    light: 1.1,
    outer: 3.6,
    painted: GILT,
  },
]
const eye = (way: 1 | -1, isShut: boolean): Glass =>
  lampEye(
    {
      x: way * 13,
      y: -H * 0.58,
      size: 7,
      color: "#ffcf5c",
      high: "#fff6c4",
      inward: way < 0 ? 1 : -1,
      dark: "#24104c",
      hasLash: true,
    },
    isShut ? "shut" : "calm",
  )
const awake: Glass = [...eye(-1, false), ...eye(1, false)]
const cross: Glass = [
  ...eye(-1, true),
  ...eye(1, true),
  {
    points: limb([-7, -H * 0.24, 0, -H * 0.28, 7, -H * 0.24], [2, 3, 2]),
    colors: ["#241638"],
    light: 0.3,
    outer: 1,
    painted: {},
  },
]
const lids = POTS.map(lid)
const pots = POTS.map((glaze) => potOf(glaze))
const light: Glass = [
  {
    points: [-W * 0.55, 0, -W * 1.1, -70, W * 1.1, -70, W * 0.55, 0],
    colors: OPAL,
    isSharp: true,
    light: 1.2,
    outer: 0,
  },
]
const SNEEZE = 34

export const urn = withEyes(
  secretLook({
    glasses: [...pots, ...lids, awake, cross],
    create(piece, run) {
      const laid = secretOf(run, piece)
      const which = laid ? partsOf(run, laid).indexOf(piece) : 0
      const body = createPart(pots[which % pots.length]).view
      const cover = createPart(lids[which % lids.length]).view
      const open = createPart(awake).view
      const shut = createPart(cross).view
      const beam = createHalo(light, 26)
      beam.blendMode = "add"
      beam.y -= RIM
      const pot = new Container({ children: [beam, body, open, shut, cover] })
      pot.position.set(piece.x, piece.y)
      let blink = (piece.id * 47) % 200
      let glows = piece.state === "open" ? 1 : 0
      return {
        view: pot,
        step() {
          blink = (blink + 1) % 230
          glows += (Number(piece.state === "open") - glows) * 0.1
        },
        draw({ step }, alpha) {
          const { state, steps } = piece
          const isCross = state === "sulks" || state === "sneezes"
          const time = steps + alpha
          const sneeze =
            state === "sneezes" && time < SNEEZE ? 1 - time / SNEEZE : 0
          // In, and then all of it out at once
          const swell = Math.sin(time * 0.75) * sneeze
          pot.scale.set(1 - swell * 0.12, 1 + swell * 0.16)
          open.visible = !isCross && blink > 7
          shut.visible = isCross || blink <= 7
          const lifts = easeOut(glows)
          cover.position.set(
            lifts * W * 1.15,
            -RIM - Math.abs(swell) * 26 + lifts * (RIM - 8),
          )
          cover.rotation = lifts * 1.15 + swell * 0.4
          // Those that sulk turn a little away.
          pot.skew.x = state === "sulks" ? Math.min(1, time / 20) * 0.05 : 0
          beam.visible = glows > 0.02
          beam.tint = opalTint(step)
          beam.alpha = glows * 0.42
        },
        lights: () => [
          opalLight(piece.x, piece.y - H, glows * 0.9, piece.steps, 360),
        ],
      }
    },
  }),
)
