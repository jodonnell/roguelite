import { Container } from "pixi.js"
import { CHIME, CHIME_HIGH, sparkAt } from "@/src/sim/furniture/chime"
import { partsOf, secretOf } from "@/src/sim/secrets/secret"
import { mix } from "../between"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { limb } from "../glass/shapes"
import { easeOut } from "../pose"
import { GILT, MILK, PLINTH } from "../secrets/paint"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"

const R = CHIME
/** Where its string is tied to the crook, over its middle. */
const TIED = 52
const drop = [
  0,
  -R - 6,
  R * 0.55,
  -R * 0.5,
  R * 0.96,
  R * 0.16,
  R * 0.66,
  R * 0.82,
  0,
  R,
  -R * 0.66,
  R * 0.82,
  -R * 0.96,
  R * 0.16,
  -R * 0.55,
  -R * 0.5,
]

/** A crook out of the ground, whose end is right over its foot. */
const crook: Glass = [
  {
    points: limb(
      [
        -46,
        0,
        -50,
        -70,
        -48,
        -140,
        -32,
        -176,
        -8,
        -184,
        6,
        -174,
        0,
        -CHIME_HIGH - TIED,
      ],
      [5, 4.5, 4.5, 4.5, 4, 3.5, 3],
    ),
    colors: ["#c9963a", "#b8852e", "#dcae54"],
    light: 1,
    outer: 4,
    inner: 2,
    cut: (_, y) => Math.floor(y / 60) + 20,
    painted: { ...GILT, round: 5 },
  },
  {
    points: [-72, 3, -62, -10, -46, -15, -30, -10, -22, 3],
    colors: ["#8a6a9a", "#7a5c8c"],
    light: 0.8,
    outer: 4,
    painted: PLINTH,
  },
]
const pane = (colors: readonly string[], light: number): Glass => [
  {
    points: [-2, -TIED, 2, -TIED, 2, -R, -2, -R],
    colors: ["#ffe08a"],
    isSharp: true,
    light: 0.8,
    outer: 2,
  },
  {
    points: drop,
    colors,
    light,
    outer: 5,
    inner: 2.4,
    cut: (x, y) => (x < 0 ? 0 : 1) + (y < 8 ? 0 : 2),
    painted: { ...MILK, round: 14, relief: 1 },
  },
]
const dark = pane(["#8cc4c8", "#c4a0d0", "#98a4dc", "#c8bca4"], 0.8)
const lit = pane(OPAL, 1.3)
const spark: Glass = [
  {
    points: [0, -15, 4, -4, 15, 0, 4, 4, 0, 15, -4, 4, -15, 0, -4, -4],
    colors: ["#ffffff"],
    isSharp: true,
    light: 1.5,
    outer: 2.4,
  },
]
/** How much of its time the spark sits at one before it leaps on. */
const SITS = 0.55

export const chime = secretLook({
  glasses: [crook, dark, lit, spark],
  create(piece, run) {
    const halo = createHalo(lit, 34)
    halo.blendMode = "add"
    const on = createPart(lit).view
    const hung = new Container({ children: [halo, createPart(dark).view, on] })
    hung.pivot.y = -TIED
    hung.position.set(piece.x, piece.y - CHIME_HIGH - TIED)
    const stand = createPart(crook).view
    stand.position.set(piece.x, piece.y)
    const view = new Container({ children: [stand, hung] })
    // The first of them has the spark that goes from one to the next.
    const laid = secretOf(run, piece)
    const all = laid ? partsOf(run, laid) : []
    const isFirst = all[0] === piece
    const star = createPart(spark).view
    const shine = createHalo(spark, 40)
    shine.blendMode = "add"
    const flying = new Container({ children: [shine, star] })
    if (isFirst) view.addChild(flying)
    let swing = 0
    let speed = 0
    let sour = 0
    let shown = piece.state === "lit" ? 1 : 0
    let touched = 0
    return {
      view,
      step({ step }) {
        speed += -swing * 0.03
        speed *= 0.965
        swing += speed
        sour = Math.max(0, sour - 1)
        shown += (Number(piece.state === "lit") - shown) * 0.2
        const at = laid && sparkAt(laid, step)
        const isHere = !!at && at.part < SITS && all[at.at] === piece
        touched += (Number(isHere) - touched) * 0.25
      },
      told({ what }, { hero }) {
        speed += hero.facing * (what === "sours" ? 0.02 : 0.05)
        if (what === "sours") sour = 26
      },
      draw({ step }, alpha) {
        const time = step + alpha
        const shiver = sour > 0 ? Math.sin(sour * 2.6) * sour * 0.008 : 0
        hung.rotation = -swing + shiver + Math.sin(time / 40 + piece.x) * 0.03
        on.alpha = Math.min(1, shown + touched * 0.45)
        halo.tint = opalTint(time + piece.x)
        halo.alpha = 0.14 + shown * 0.4 + touched * 0.35
        const at = laid && sparkAt(laid, step)
        flying.visible = isFirst && !!at
        if (!at) return
        const from = all[at.at]
        const to = all[at.at + 1]
        const leap = to
          ? easeOut(Math.max(0, (at.part - SITS) / (1 - SITS)))
          : 0
        const goal = to ?? from
        flying.position.set(
          mix(from.x, goal.x, leap),
          mix(from.y, goal.y, leap) -
            CHIME_HIGH -
            Math.sin(leap * Math.PI) * 70,
        )
        flying.rotation = time * 0.07
        const last = at.at === all.length - 1 ? 1 - at.part : 1
        const first = at.at === 0 ? Math.min(1, at.part * 5) : 1
        flying.scale.set(Math.min(last * 2, first, 1))
        shine.tint = opalTint(time)
        shine.alpha = 0.6
      },
      lights: () => [
        opalLight(
          piece.x,
          piece.y - CHIME_HIGH,
          Math.max(shown, touched * 0.6, 0.2) * 0.8,
          piece.steps,
          330,
        ),
      ],
    }
  },
})
