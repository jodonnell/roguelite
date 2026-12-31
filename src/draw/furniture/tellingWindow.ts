import { Container } from "pixi.js"
import { URN } from "@/src/sim/furniture/urn"
import { secretOf } from "@/src/sim/secrets/secret"
import { fan } from "../glass/cuts"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { arch, box } from "../glass/shapes"
import { GILT, MILK } from "../secrets/paint"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"
import { POTS, potOf } from "./urn"

const WIDE = 206
const HIGH = 176
/** How far over the floor its sill is. */
const SILL = 96
const SMALL = 0.56
const APART = 57

const frame: Glass = [
  {
    points: arch(0, 8, WIDE + 24, HIGH + 20),
    colors: OPAL,
    light: 0.96,
    outer: 6,
    inner: 2.6,
    cut: fan(0, -HIGH * 0.4, 15),
    painted: MILK,
  },
  {
    points: arch(0, 0, WIDE, HIGH),
    colors: ["#2c3a7c", "#344488", "#26326c", "#3c3a84"],
    light: 0.7,
    outer: 5,
    inner: 2.4,
    cut: fan(0, -12, 9, [104]),
    painted: { deep: "#140c48", high: "#7a8cf0", round: 60, relief: 0.6 },
  },
  {
    points: box(-WIDE / 2, -17, WIDE, 17),
    colors: ["#c9963a", "#b8852e"],
    isSharp: true,
    light: 1,
    outer: 4.5,
    painted: GILT,
  },
]
/** What comes out of the right one. */
const beam: Glass = [
  {
    points: [-13, 0, -34, -92, 34, -92, 13, 0],
    colors: OPAL,
    isSharp: true,
    light: 1.35,
    outer: 3,
    cut: fan(0, 30, 24),
    painted: { ...MILK, relief: 0.2 },
  },
]
const dim = POTS.map((glaze) => potOf(glaze, 0.62))
const lit = POTS.map((glaze) => potOf(glaze, 1.15))

/** A window whose picture tells of three pots, and of the one that has something in it. */
export const tellingWindow = secretLook({
  glasses: [frame, beam, ...dim, ...lit],
  create(piece, run) {
    const answer = secretOf(run, piece)?.answer ?? 0
    const ray = createPart(beam).view
    const halo = createHalo(beam, 22)
    halo.blendMode = "add"
    const pots = POTS.map((_, i) => {
      const pot = createPart((i === answer ? lit : dim)[i]).view
      pot.scale.set(SMALL)
      pot.position.set((i - 1) * APART, -16)
      return pot
    })
    const light = new Container({ children: [halo, ray] })
    light.position.set((answer - 1) * APART, -16 - URN.height * SMALL + 6)
    const view = new Container({
      children: [createPart(frame).view, light, ...pots],
    })
    view.position.set(piece.x, piece.y - SILL)
    return {
      view,
      draw({ step }, alpha) {
        const time = step + alpha
        ray.alpha = 0.82 + 0.16 * Math.sin(time / 21)
        halo.tint = opalTint(time)
        halo.alpha = 0.34 + 0.12 * Math.sin(time / 21)
      },
      lights: () => [
        opalLight(piece.x, piece.y - SILL - HIGH / 2, 0.45, 0, 380),
      ],
    }
  },
})
