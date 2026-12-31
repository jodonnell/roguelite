import { withEyes } from "./dimmed"
import { Container } from "pixi.js"
import { SHUTTERS } from "@/src/sim/furniture/shyShutters"
import { fan } from "../glass/cuts"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { arch, box } from "../glass/shapes"
import { line, wash } from "../glass/brush"
import { lampEye } from "../glass/gaze"
import { GILT, MILK } from "../secrets/paint"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"

const W = SHUTTERS.wide
const H = SHUTTERS.tall

/** Around its middle: what is behind the shutters. */
const window: Glass = [
  {
    points: arch(0, H + 9, 2 * W + 26, 2 * H + 24),
    colors: ["#c9963a", "#b8852e", "#dcae54"],
    light: 0.95,
    outer: 5,
    inner: 2.4,
    cut: fan(0, 0, 11),
    painted: { ...GILT, round: 8 },
  },
  {
    points: arch(0, H, 2 * W, 2 * H),
    colors: OPAL,
    light: 1.12,
    outer: 4,
    cut: fan(0, H * 0.3, 9),
    painted: MILK,
  },
  {
    points: box(-W - 18, H + 2, 2 * W + 36, 14),
    colors: ["#dcae54", "#c9963a"],
    isSharp: true,
    light: 1,
    outer: 4.5,
    painted: GILT,
  },
]
/** One shutter, hinged at 0, and closed to the right of it. An eye is painted on it. */
const shutter: Glass = [
  {
    points: [0, H, 0, -H * 0.12, 9, -H * 0.5, 26, -H * 0.82, W, -H, W, H],
    colors: ["#3f8c9c"],
    isSharp: true,
    light: 0.95,
    outer: 5,
    painted: {
      deep: "#1c2868",
      high: "#a8f0dc",
      round: 9,
      hatch: 0.12,
      strokes: [
        // Its slats
        ...[-0.6, -0.34, -0.1, 0.48, 0.7, 0.88].map((part) =>
          line([7, H * part, W / 2, H * part + 2, W - 6, H * part], 2.6, {
            strength: 0.7,
          }),
        ),
        // The lid of an eye that is shut, with its lashes
        line([10, 6, 26, 15, 42, 6], 5, { width: [3, 5, 3] }),
        ...[-1, 0, 1].map((way) =>
          line(
            [26 + way * 10, way ? 12 : 15, 26 + way * 14, way ? 21 : 25],
            3,
            { width: [3, 2] },
          ),
        ),
        wash([W - 7, -H * 0.8, W - 7, H], 6, 0.4),
      ],
    },
  },
]
/** What looks out as long as nobody looks in. */
const eyes: Glass = [-1, 1].flatMap((way) =>
  lampEye(
    {
      x: way * 17,
      y: 4,
      size: 13,
      color: "#ffcf5c",
      high: "#fff6c4",
      inward: way < 0 ? 1 : -1,
      dark: "#3a2070",
    },
    "wide",
  ),
)

export const shyShutters = withEyes(
  secretLook({
    glasses: [window, shutter, eyes],
    create(piece) {
      const halo = createHalo(window.slice(1, 2), 46)
      halo.blendMode = "add"
      const leaves = [-1, 1].map((way) => {
        const leaf = createPart(shutter).view
        leaf.x = -way * -W
        return { leaf, way }
      })
      const face = new Container({ children: [createPart(eyes).view] })
      const view = new Container({
        children: [
          halo,
          createPart(window).view,
          face,
          ...leaves.map(({ leaf }) => leaf),
        ],
      })
      view.position.set(piece.x, piece.y - SHUTTERS.high)
      let was = piece.turn
      let now = piece.turn
      let blush = 0
      let look = 0
      return {
        view,
        step({ hero }) {
          was = now
          now = piece.turn
          blush = Math.max(0, blush - 1)
          look += (Math.sign(hero.x - piece.x) * 5 - look) * 0.1
        },
        told({ what }) {
          if (what === "slams") blush = 20
        },
        draw({ step }, alpha) {
          const time = step + alpha
          const open = was + (now - was) * alpha
          for (const { leaf, way } of leaves) {
            // Open, they lie flat against the wall on either side.
            leaf.scale.x = -way * (1 - open * 1.72)
          }
          const isOpen = piece.state === "open"
          // At last it only shines, and whoever it was has gone to tell the others.
          face.visible = open > 0.05
          face.alpha = isOpen ? Math.max(0, 1 - piece.steps / 40) : 1
          face.x = look
          const blinks = Math.floor(time) % 170 < 6 ? 0.1 : 1
          face.scale.y = blinks * Math.min(1, 0.4 + open)
          view.x = piece.x + Math.sin(blush * 2.2) * blush * 0.2
          halo.tint = opalTint(time)
          halo.alpha = open * 0.4
        },
        lights: () => [
          opalLight(
            piece.x,
            piece.y - SHUTTERS.high,
            0.12 + piece.turn * 0.8,
            piece.steps,
          ),
        ],
      }
    },
  }),
)
