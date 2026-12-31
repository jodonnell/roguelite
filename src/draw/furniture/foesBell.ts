import { Container } from "pixi.js"
import { foes } from "@/src/sim/foes"
import { BELL } from "@/src/sim/furniture/foesBell"
import { secretOf } from "@/src/sim/secrets/secret"
import { createFoe } from "@/src/sim/stepFoes"
import { createFoeFigure } from "../foes/figure"
import { foeGlasses } from "../foes/index"
import { fan, strips } from "../glass/cuts"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse, limb } from "../glass/shapes"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"

const W = BELL.width / 2
const H = BELL.height
const BEAM = H + BELL.high + 34
const GOLD = ["#c9963a", "#b8852e", "#dcae54"]

/** Two posts and a beam, whose foot is at 0. */
const stand: Glass = [
  ...[-1, 1].map((way) => ({
    points: limb([way * 78, 2, way * 70, -90, way * 64, -BEAM], [9, 5.5, 5]),
    colors: ["#7a5c8c", "#8a6a9a", "#6c5080"],
    light: 0.62,
    outer: 4,
    cut: (_: number, y: number) => Math.floor(y / 44) + 9,
  })),
  {
    points: limb([-84, -BEAM + 8, 0, -BEAM - 9, 84, -BEAM + 8], [5, 9, 5]),
    colors: GOLD,
    light: 0.76,
    outer: 4,
    cut: strips(0, 29),
  },
]
/** It hangs from 0. */
const bell: Glass = [
  { points: ellipse(0, H + 4, 11, 12, 14), colors: GOLD, light: 0.8, outer: 4 },
  {
    points: [
      -12,
      0,
      12,
      0,
      25,
      14,
      30,
      48,
      36,
      H - 18,
      W,
      H - 2,
      -W,
      H - 2,
      -36,
      H - 18,
      -30,
      48,
      -25,
      14,
    ],
    colors: GOLD,
    light: 0.84,
    outer: 5,
    cut: strips(0, 23),
  },
  {
    points: [-39, H - 21, 39, H - 21, W + 2, H, -W - 2, H],
    colors: OPAL,
    isSharp: true,
    light: 1,
    outer: 4,
    cut: strips(0, 15),
  },
  // Eyes that are shut, until somebody rings it
  ...[-1, 1].map((way) => ({
    points: limb([way * 6, 46, way * 13, 51, way * 20, 46], [2, 3.4, 2]),
    colors: ["#3a2458"],
    light: 0.3,
    outer: 0.8,
  })),
]
/** Whom it is for: a likeness in a frame, on top of the beam. */
const plaque: Glass = [
  {
    points: ellipse(0, 0, 53, 53, 36),
    colors: OPAL,
    light: 0.98,
    outer: 5,
    cut: fan(0, 0, 18),
  },
  {
    points: ellipse(0, 0, 41, 41, 32),
    colors: ["#5a76c8", "#6886d4", "#4c68b8"],
    light: 0.8,
    outer: 4,
    cut: fan(0, 0, 9),
  },
]
const PLAQUE_Y = -BEAM - 46
/** How large the likeness is, at most. */
const LIKENESS = 62

export const foesBell = secretLook({
  glasses: [stand, bell, plaque],
  create(piece, run) {
    const kind = secretOf(run, piece)?.foe ?? "candleback"
    const { width, height } = foes[kind]
    const size = LIKENESS / Math.max(width, height)
    const foe = createFoe(kind, 0, 0, 0)
    foe.wasY = foe.y = 0
    foe.facing = 1
    const figure = createFoeFigure(foeGlasses[kind], 1)
    const likeness = new Container({ children: [figure.view] })
    likeness.scale.set(size)
    likeness.y = PLAQUE_Y + (height * size) / 2
    const halo = createHalo(bell, 44)
    halo.blendMode = "add"
    const hung = new Container({
      children: [halo, createPart(bell).view],
    })
    hung.y = -BELL.high - H
    const frame = createPart(plaque).view
    frame.y = PLAQUE_Y
    const view = new Container({
      children: [createPart(stand).view, hung, frame, likeness],
    })
    view.position.set(piece.x, piece.y)
    let swing = 0
    let speed = 0
    let rings = 0
    let clonk = 0
    figure.step(foe, false)
    return {
      view,
      step({ hero }) {
        speed = (speed - swing * 0.024) * 0.985
        swing += speed
        rings += (Number(piece.state === "rings") - rings) * 0.06
        clonk = Math.max(0, clonk - 1)
        // It looks at the hero, as pictures of ancestors do.
        foe.facing = hero.x < piece.x ? -1 : 1
        figure.step(foe, false)
      },
      told({ what }, { hero }) {
        const way = hero.x < piece.x ? 1 : -1
        speed += way * (what === "rings" ? 0.09 : 0.012)
        if (what === "clonks") clonk = 12
      },
      draw({ step }, alpha) {
        const time = step + alpha
        hung.rotation = -swing + Math.sin(clonk * 2.4) * clonk * 0.002
        halo.tint = opalTint(time)
        halo.alpha = rings * 0.5
        figure.draw(foe, 1)
      },
      lights: () => [
        opalLight(piece.x, piece.y - 80, 0.2 + rings * 0.7, piece.steps, 380),
      ],
    }
  },
})
