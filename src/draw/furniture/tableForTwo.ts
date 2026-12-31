import { Container } from "pixi.js"
import { CHAIR, SERVED_AFTER, TABLE } from "@/src/sim/furniture/tableForTwo"
import { line, wash } from "../glass/brush"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"
import { CHINA, GILT, MILK, TIMBER } from "../secrets/paint"

const W = TABLE.half
const H = TABLE.high
const S = CHAIR.half
const HIGH = CHAIR.high

const table: Glass = [
  ...[-1, 1].map((way) => ({
    points: limb([way * (W - 26), -H + 20, way * (W - 20), 0], [7, 5]),
    colors: ["#94543f"],
    light: 0.85,
    outer: 4,
    painted: TIMBER,
  })),
  // The good cloth, ironed by nobody
  {
    points: [
      -W,
      -H,
      W,
      -H,
      W + 5,
      -H + 34,
      W - 12,
      -H + 52,
      W - 28,
      -H + 38,
      W - 46,
      -H + 54,
      10,
      -H + 40,
      -8,
      -H + 54,
      -W + 48,
      -H + 38,
      -W + 28,
      -H + 54,
      -W + 12,
      -H + 38,
      -W - 5,
      -H + 46,
    ],
    colors: ["#fff4e4", "#f2e2f4", "#fffaf0"],
    isSharp: true,
    light: 0.98,
    outer: 5,
    inner: 2,
    cut: (x) => Math.floor((x + 200) / 37),
    painted: {
      deep: "#8a6ab8",
      high: "#ffffff",
      round: 10,
      strokes: [
        line([-W + 30, -H + 8, -W + 26, -H + 48], 2, { strength: 0.6 }),
        line([10, -H + 8, 8, -H + 38], 2, { strength: 0.6 }),
        line([W - 30, -H + 8, W - 28, -H + 36], 2, { strength: 0.6 }),
      ],
    },
  },
  ...[-1, 1].map((way) => ({
    points: ellipse(way * 46, -H - 4, 21, 5, 20),
    colors: ["#dfe8ff"],
    light: 1.05,
    outer: 3.4,
    painted: CHINA,
  })),
  {
    points: limb([0, -H - 1, 0, -H - 26], [9, 3.6]),
    colors: ["#ffd564"],
    light: 1,
    outer: 3.4,
    painted: GILT,
  },
  {
    points: box(-4.5, -H - 44, 9, 20),
    colors: ["#fff4d8"],
    isSharp: true,
    light: 1.05,
    outer: 3,
    painted: {},
  },
]
const flame: Glass = [
  {
    points: [0, 4, -7, -3, -4, -14, 1, -24, 6, -11, 7, -2],
    colors: OPAL,
    light: 1.5,
    outer: 2.6,
    cut: (_, y) => (y < -9 ? 0 : 3),
    painted: MILK,
  },
]
/** Its seat is at 0 to each side of its middle. It looks to the left. */
const chair: Glass = [
  ...[-S + 8, S - 6].map((x) => ({
    points: limb([x, -HIGH + 8, x * 1.08, 0], [5.4, 4.4]),
    colors: ["#94543f"],
    light: 0.9,
    outer: 4,
    painted: TIMBER,
  })),
  {
    points: [
      S - 12,
      -HIGH,
      S - 12,
      -HIGH - 70,
      S - 4,
      -HIGH - 86,
      S + 6,
      -HIGH - 78,
      S + 2,
      -HIGH + 4,
    ],
    colors: ["#b8785a", "#a86a50"],
    light: 0.95,
    outer: 4.6,
    cut: (_, y) => Math.floor(-y / 44),
    painted: TIMBER,
  },
]
/** The cushion that can be stood on. */
const cushion: Glass = [
  {
    points: box(-S, -HIGH, 2 * S, 14),
    colors: ["#ffd564", "#ffc23e", "#ffe08a"],
    isSharp: true,
    light: 1.02,
    outer: 4.4,
    inner: 2,
    cut: (x) => Math.floor((x + 100) / 26),
    painted: GILT,
  },
]
/** Tied around a neck that nobody sees, around 0. */
const napkin: Glass = [
  {
    points: [-20, -14, -4, -9, 16, -15, 15, 8, 2, 30, -16, 12],
    colors: [OPAL[1], "#fff4fa", OPAL[2]],
    light: 1.15,
    outer: 4,
    inner: 2,
    cut: (x) => (x < -6 ? 0 : x < 7 ? 1 : 2),
    painted: {
      ...MILK,
      strokes: [line([-12, -4, 0, 1, 12, -5], 2), wash([0, 2, 1, 22], 5, 0.4)],
    },
  },
  {
    points: [17, -14, 32, -22, 34, -8, 20, -7],
    colors: [OPAL[1]],
    light: 1.1,
    outer: 3.4,
    painted: MILK,
  },
]
const spoon: Glass = [
  {
    points: limb([0, 24, 0, 0], [2.4, 2.6]),
    colors: ["#d8dcf4"],
    light: 1.1,
    outer: 2.8,
    painted: CHINA,
  },
  {
    points: ellipse(0, -7, 6, 9, 14),
    colors: ["#eef0ff"],
    light: 1.2,
    outer: 3,
    painted: CHINA,
  },
]
const bowl: Glass = [
  {
    points: [-22, -16, 22, -16, 16, -2, 8, 3, -8, 3, -16, -2],
    colors: [OPAL[4], "#f4f8ff"],
    light: 1.12,
    outer: 4,
    cut: (x) => (x < 3 ? 1 : 0),
    painted: CHINA,
  },
  {
    points: ellipse(0, -17, 20, 5, 18),
    colors: ["#ffb060"],
    light: 1.3,
    outer: 3,
    painted: { deep: "#c06a4a", high: "#fff0b0" },
  },
]

export const tableForTwo = secretLook({
  glasses: [table, flame, chair, cushion, napkin, spoon, bowl],
  create(piece) {
    const way = piece.vx || 1
    const seatAt = (side: number) => {
      const one = new Container({
        children: [createPart(chair).view, createPart(cushion).view],
      })
      one.x = side * CHAIR.aside
      one.scale.x = side
      return one
    }
    // The chair that is free, which beckons
    const free = createHalo(cushion, 30)
    free.blendMode = "add"
    const beckons = new Container({ children: [free] })
    beckons.x = way * CHAIR.aside
    beckons.scale.x = way
    const light = createPart(flame).view
    light.y = -H - 46
    const lightHalo = createHalo(flame, 40)
    lightHalo.blendMode = "add"
    const glow = new Container({ children: [lightHalo] })
    glow.y = light.y
    const bib = createPart(napkin).view
    const bibHalo = createHalo(napkin, 24)
    bibHalo.blendMode = "add"
    const guest = new Container({ children: [bibHalo, bib] })
    guest.scale.x = way
    const held = createPart(spoon).view
    const bowls = [-1, 1].map((side) => {
      const one = createPart(bowl).view
      one.position.set(side * 46, -H - 8)
      return one
    })
    const view = new Container({
      children: [
        seatAt(way),
        seatAt(-way),
        beckons,
        guest,
        createPart(table).view,
        glow,
        light,
        ...bowls,
        held,
      ],
    })
    view.position.set(piece.x, piece.y)
    let tuts = 0
    let nods = 0
    return {
      view,
      trembling: [light],
      told({ what }) {
        if (what === "tuts") tuts = 1
        if (what === "sits") nods = 1
      },
      step() {
        tuts *= 0.95
        nods *= 0.96
      },
      draw({ step }, alpha) {
        const time = step + alpha
        const isServed = piece.state === "served"
        const waits = piece.state === "sits" ? piece.steps / SERVED_AFTER : 0
        const base = { x: -way * (CHAIR.aside - 10), y: -HIGH - 62 }
        guest.position.set(
          base.x + Math.sin(tuts * 22) * tuts * 9,
          base.y + Math.sin(time / 34) * 3 + Math.sin(nods * Math.PI) * 14,
        )
        guest.rotation = Math.sin(nods * Math.PI) * 0.25 * way
        // It taps on the table as long as it has to wait, and then it eats.
        const taps = Math.max(0, Math.sin(time / 9)) ** 6 * 9
        const eats = isServed ? (Math.sin(time / 13) + 1) / 2 : 0
        // Now and then it points over to the chair that is free.
        const isFree = piece.state !== "sits" && !isServed
        const points = isFree ? Math.max(0, Math.sin(time / 38)) ** 3 : 0
        const waves = Math.sin(time / 5) * points * 0.22
        held.position.set(
          -way * (82 + eats * 22 - points * 34),
          -H - 34 - (isServed ? eats * 34 : taps * (1 - points)) - points * 34,
        )
        held.rotation = -way * (0.35 - eats * 0.9 - points * 1.7 - waves)
        free.visible = isFree
        free.tint = opalTint(time)
        free.alpha = 0.22 + points * 0.5
        // The bowls come out of nowhere, a little before one believes in them.
        bowls.forEach((one) => {
          const comes = isServed ? 1 : Math.max(0, waits * 4 - 3)
          one.visible = comes > 0
          one.alpha = comes
          one.scale.set(0.6 + comes * 0.4)
        })
        light.scale.set(
          1 + Math.sin(time / 5) * 0.05 + waits * 0.35,
          1 + Math.sin(time / 7) * 0.09 + waits * 0.6,
        )
        lightHalo.tint = opalTint(time)
        lightHalo.alpha = 0.5 + waits * 0.4
        bibHalo.tint = opalTint(time + 90)
        bibHalo.alpha = 0.24
      },
      lights: () => [
        opalLight(piece.x, piece.y - H - 60, 0.42, piece.steps, 360),
      ],
    }
  },
})
