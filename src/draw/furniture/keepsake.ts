import { Container } from "pixi.js"
import { COMES_STEPS } from "@/src/sim/furniture/keepsake"
import { isOddment, secretOf } from "@/src/sim/secrets/secret"
import { SECRET_NAMES } from "@/src/sim/secrets/names"
import { fan } from "../glass/cuts"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse } from "../glass/shapes"
import { easeOut } from "../pose"
import { PICTURE, pictures } from "../secrets/chapters"
import { MILK } from "../secrets/paint"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"

/** The rim that all of them have, which is of opal. */
const rim: Glass = [
  {
    points: ellipse(0, 0, PICTURE + 15, PICTURE + 15, 40),
    colors: OPAL,
    light: 1.06,
    outer: 6,
    inner: 2.6,
    cut: fan(0, 0, 12),
    painted: MILK,
  },
]
const SIZE = 0.46
const TAKEN_STEPS = 16

/** A pane of the great window, small enough to be carried in an apron. */
export const keepsake = secretLook({
  glasses: [
    rim,
    ...SECRET_NAMES.flatMap((name) => [
      pictures[name].ground,
      pictures[name].figure,
    ]),
  ],
  create(piece, run) {
    const halo = createHalo(rim, 60)
    halo.blendMode = "add"
    const laid = secretOf(run, piece)?.kind
    const kind = laid && !isOddment(laid) ? laid : undefined
    const isFirst = kind && (run.panes[kind] ?? 0) === 0
    const shown = kind
      ? [
          createPart(pictures[kind].ground).view,
          ...(isFirst ? [] : [createPart(pictures[kind].figure).view]),
        ]
      : []
    const disc = new Container({ children: [createPart(rim).view, ...shown] })
    const view = new Container({ children: [halo, disc] })
    let seen = 0
    return {
      view,
      step() {
        const { state, steps } = piece
        seen =
          state === "comes"
            ? easeOut(steps / COMES_STEPS)
            : state === "there"
              ? 1
              : state === "taken"
                ? Math.max(0, 1 - steps / TAKEN_STEPS)
                : 0
      },
      draw({ step }, alpha) {
        view.visible = seen > 0
        const time = step + alpha
        const isGoing = piece.state === "taken"
        const up = isGoing ? (1 - seen) * 90 : (1 - seen) * -40
        view.position.set(piece.x, piece.y - up + Math.sin(time / 22) * 5)
        const size = SIZE * (isGoing ? 0.3 + 0.7 * seen : seen)
        view.scale.set(size)
        // It turns once about itself as it comes, as a coin does.
        disc.scale.x = isGoing ? 1 : Math.cos((1 - seen) * Math.PI * 2)
        disc.rotation = Math.sin(time / 37) * 0.08
        halo.tint = opalTint(time)
        halo.alpha = (0.42 + 0.12 * Math.sin(time / 14)) * seen
      },
      lights: () => [opalLight(piece.x, piece.y, seen * 0.8, piece.steps)],
    }
  },
})
