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
import { line, wash } from "../glass/brush"
import { GILT, MILK, PLINTH } from "../secrets/paint"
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
    light: 0.85,
    outer: 4.5,
    painted: {
      ...PLINTH,
      // Turned on a lathe
      strokes: [-34, -78, -84, -122].map((y) =>
        line([way * 74 - 9, y, way * 74, y + 3, way * 72 + 9, y], 2.6),
      ),
    },
  })),
  {
    points: limb([-84, -BEAM + 8, 0, -BEAM - 9, 84, -BEAM + 8], [5, 9, 5]),
    colors: GOLD,
    light: 1,
    outer: 4.5,
    painted: {
      ...GILT,
      strokes: [
        line([-78, -BEAM + 9, 0, -BEAM - 5, 78, -BEAM + 9], 2.2, {
          strength: 0.6,
        }),
      ],
    },
  },
]
/** It hangs from 0. */
const bell: Glass = [
  {
    points: ellipse(0, H + 4, 11, 12, 14),
    colors: [GOLD[0]],
    light: 1,
    outer: 4,
    painted: GILT,
  },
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
    colors: [GOLD[0]],
    light: 1.05,
    outer: 5.5,
    painted: {
      ...GILT,
      round: 26,
      hatch: 0.14,
      strokes: [
        line([-26, 19, 0, 23, 26, 19], 2.8, { strength: 0.8 }),
        line([-27, 25, 0, 29, 27, 25], 2, { strength: 0.6 }),
        wash([-34, H - 27, 0, H - 24, 34, H - 27], 8, 0.6),
        // Eyes that are shut, until somebody rings it
        ...[-1, 1].map((way) =>
          line([way * 5, 44, way * 12, 50, way * 20, 44], 4, {
            width: [2.6, 4, 2.6],
          }),
        ),
        line([17, 34, 21, 52, 24, 66], 3.4, { paint: "light" }),
      ],
    },
  },
  {
    points: [-39, H - 21, 39, H - 21, W + 2, H, -W - 2, H],
    colors: OPAL,
    isSharp: true,
    light: 1.15,
    outer: 4,
    inner: 2,
    cut: strips(0, 23),
    painted: MILK,
  },
]
/** Whom it is for: a likeness in a frame, on top of the beam. */
const plaque: Glass = [
  {
    points: ellipse(0, 0, 53, 53, 36),
    colors: OPAL,
    light: 1.12,
    outer: 5,
    inner: 2.4,
    cut: fan(0, 0, 12),
    painted: { ...MILK, round: 12 },
  },
  {
    points: ellipse(0, 0, 41, 41, 32),
    colors: ["#5a76c8"],
    light: 0.9,
    outer: 4,
    painted: { deep: "#2c2c80", high: "#a8c8ff", round: 40, relief: 0.5 },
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
