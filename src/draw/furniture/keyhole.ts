import { Container } from "pixi.js"
import { KEYHOLE } from "@/src/sim/furniture/keyhole"
import { KEY_SHAPES } from "@/src/sim/secrets/strayKey"
import { secretOf } from "@/src/sim/secrets/secret"
import { fan } from "../glass/cuts"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { arch } from "../glass/shapes"
import { easeOut } from "../pose"
import { holeOf } from "../secrets/keys"
import { line, ring } from "../glass/brush"
import { GILT, MILK, PLINTH } from "../secrets/paint"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"

const W = KEYHOLE.width
const H = KEYHOLE.height

/** What is behind the little door: hardly anything, but it shines. */
const frame: Glass = [
  {
    points: arch(0, 7, W + 24, H + 20),
    colors: ["#c9963a", "#b8852e", "#dcae54"],
    light: 1,
    outer: 5,
    inner: 2.4,
    cut: fan(0, -H / 2, 11),
    painted: { ...GILT, round: 8 },
  },
  {
    points: arch(0, 0, W, H),
    colors: OPAL,
    light: 1.15,
    outer: 4,
    cut: fan(0, -H * 0.4, 9),
    painted: MILK,
  },
]
const doors = Array.from({ length: KEY_SHAPES }, (_, shape): Glass => [
  {
    points: arch(0, 0, W, H),
    colors: ["#6a50b0"],
    light: 0.9,
    outer: 5,
    painted: {
      ...PLINTH,
      round: 12,
      strokes: [
        // Its boards, and the nails in them
        ...[-0.22, 0.22].map((part) =>
          line([W * part, -4, W * part + 1, -H / 2, W * part, -H + 6], 2.4, {
            strength: 0.65,
          }),
        ),
        ...[-0.36, 0, 0.36].map((part) =>
          line(ring(W * part, -9, 1.4), 3, { paint: "#e8b84c" }),
        ),
      ],
    },
  },
  ...holeOf(shape, 0.92).map((hole) => ({
    ...hole,
    points: hole.points.map((v, i) => (i % 2 ? v - H * 0.55 : v)),
  })),
])
const OPENS = 26

export const keyhole = secretLook({
  glasses: [frame, ...doors],
  create(piece, run) {
    const shape = (secretOf(run, piece)?.answer ?? 0) % KEY_SHAPES
    const leaf = createPart(doors[shape]).view
    leaf.pivot.x = -W / 2
    leaf.x = -W / 2
    const halo = createHalo(doors[shape].slice(1), 18)
    halo.blendMode = "add"
    const door = new Container({ children: [leaf] })
    leaf.addChild(halo)
    const view = new Container({ children: [createPart(frame).view, door] })
    view.position.set(piece.x, piece.y - KEYHOLE.high)
    let opened = piece.state === "open" ? 1 : 0
    let rattling = 0
    return {
      view,
      step() {
        if (piece.state === "open") opened = Math.min(1, opened + 1 / OPENS)
        rattling = Math.max(0, rattling - 1)
      },
      told({ what }) {
        if (what === "rattles") rattling = 18
      },
      draw({ step }, alpha) {
        const time = step + alpha
        // It swings open towards the left, and is seen from its edge then.
        leaf.scale.x = 1 - easeOut(opened) * 1.22
        door.rotation = Math.sin(rattling * 2.3) * rattling * 0.0022
        halo.tint = opalTint(time)
        halo.alpha = (0.22 + 0.12 * Math.sin(time / 25)) * (1 - opened)
      },
      lights: () => [
        opalLight(
          piece.x,
          piece.y - KEYHOLE.high - H / 2,
          0.25 + opened * 0.6,
          piece.steps,
          340,
        ),
      ],
    }
  },
})
