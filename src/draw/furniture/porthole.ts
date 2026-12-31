import { Container, Graphics } from "pixi.js"
import { KNOCK_EVERY, PORTHOLE } from "@/src/sim/furniture/porthole"
import { line, ring, spot, wash } from "../glass/brush"
import { fan } from "../glass/cuts"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { ellipse, limb } from "../glass/shapes"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"
import { GILT, MILK } from "../secrets/paint"

const R = PORTHOLE.reach
const INSIDE = R - 13
/** It never knocks more often than there are lamps. */
const LAMPS = 4

/** The night outside. All of the sea is far below. */
const night: Glass = [
  {
    points: ellipse(0, 0, INSIDE + 4, INSIDE + 4, 36),
    colors: ["#24408c", "#2c4e9c", "#1e3478"],
    light: 0.85,
    outer: 3,
    inner: 2,
    cut: (x, y) => Math.floor((y + Math.sin(x / 13) * 5 + 80) / 24),
    painted: {
      deep: "#101850",
      high: "#7ab4f0",
      round: 24,
      strokes: [
        spot(ring(-24, -24, 2.4), "light"),
        spot(ring(20, -34, 1.8), "light"),
        spot(ring(30, -8, 2), "light"),
      ],
    },
  },
]
const rim: Glass = [
  {
    points: [
      ...ellipse(0, 0, R, R, 40),
      R,
      0,
      ...ellipse(0, 0, INSIDE, INSIDE, 40)
        .toReversed()
        .reduce<number[]>(
          (all, _, i, list) => (i % 2 ? all : [...all, list[i + 1], list[i]]),
          [],
        ),
      INSIDE,
      0,
    ],
    colors: ["#ffd564", "#f0b040", "#ffc23e", "#e8a838"],
    isSharp: true,
    light: 1,
    outer: 5,
    inner: 2.4,
    cut: fan(0, 0, 12),
    painted: { ...GILT, round: 7 },
  },
]
/** One for each time that is knocked. */
const lamp: Glass = [
  {
    points: ellipse(0, 0, 8, 8, 14),
    colors: [OPAL[0]],
    light: 1.4,
    outer: 3.6,
    painted: MILK,
  },
]
const dark: Glass = [
  {
    points: ellipse(0, 0, 8, 8, 14),
    colors: ["#5a4a8c"],
    light: 0.7,
    outer: 3.6,
    painted: { deep: "#1c1040", high: "#a08ad0", round: 5 },
  },
]
/** The postman, with the parcel on his back in place of a house. He looks left. */
const postman: Glass = [
  {
    points: [-26, 44, -20, 30, 2, 26, 40, 34, 46, 46, 10, 50],
    colors: ["#e8b890", "#d8a07c"],
    light: 1,
    outer: 4,
    painted: { deep: "#8a4a78", high: "#fff0d0", round: 8 },
  },
  {
    points: [2, 32, 0, 4, 22, -4, 42, 4, 42, 34],
    colors: ["#c98a50", "#b87842"],
    isSharp: true,
    light: 0.98,
    outer: 4,
    cut: (x) => (x < 21 ? 0 : 1),
    painted: {
      deep: "#5a2448",
      high: "#ffdca0",
      round: 8,
      strokes: [
        line([1, 17, 22, 13, 42, 18], 3.4, { paint: "#fff0c8" }),
        line([21, -3, 21, 34], 3.4, { paint: "#fff0c8" }),
      ],
    },
  },
  {
    points: [-28, 42, -34, 18, -28, 0, -14, -4, -6, 8, -10, 30, -8, 42],
    colors: ["#f0c8a0"],
    light: 1.06,
    outer: 4,
    painted: {
      deep: "#a05a80",
      high: "#fff6dc",
      round: 9,
      strokes: [
        line([-30, 20, -24, 25, -16, 22], 3, { width: [1.6, 3, 1.6] }),
        wash([-15, 15, -12, 17], 6, 0.4, "#e07a8a"),
      ],
    },
  },
  // His cap, which was in fashion when he set out
  {
    points: [-34, -2, -30, -17, -12, -20, -5, -8, -8, 0, -22, -3],
    colors: ["#4a6ad0", "#5a7ae0"],
    light: 1,
    outer: 3.6,
    painted: { deep: "#1c2470", high: "#c0d4ff", round: 7 },
  },
]
/** An eye on its stalk, from its foot at 0. It is what he knocks with. */
const stalk: Glass = [
  {
    points: limb([0, 0, -5, -14, -13, -24], [3.4, 3, 3]),
    colors: ["#f0c8a0"],
    light: 1,
    outer: 3,
  },
  {
    points: ellipse(-14, -27, 7.5, 7.5, 14),
    colors: ["#fff8e0"],
    light: 1.3,
    outer: 3,
    painted: {
      deep: "#c8a080",
      high: "#ffffff",
      strokes: [spot(ring(-16, -27, 3), "#2a1440")],
    },
  },
]

/** How long he taps, after each beat. */
const TAPS = 9
const LEAVES = 150

export const porthole = secretLook({
  glasses: [night, rim, lamp, dark, postman, stalk],
  create(piece) {
    const lamps = Array.from({ length: LAMPS }, (_, i) => {
      const lit = createPart(lamp).view
      const off = createPart(dark).view
      const halo = createHalo(lamp, 20)
      halo.blendMode = "add"
      const one = new Container({ children: [off, halo, lit] })
      one.position.set((i - (LAMPS - 1) / 2) * 27, R + 20)
      return { one, lit, halo }
    })
    const stalks = [-24, -14].map((x) => {
      const one = createPart(stalk).view
      one.position.set(x, -14)
      return one
    })
    const snail = new Container({
      children: [...stalks, createPart(postman).view],
    })
    const mask = new Graphics().circle(0, 0, INSIDE).fill("#ffffff")
    const pane = createPart(night).view
    const out = new Container({ children: [pane, snail] })
    out.mask = mask
    const ripple = new Graphics({ blendMode: "add" })
      .circle(0, 0, 18)
      .stroke({ color: "#ffffff", width: 4 })
    const halo = createHalo(rim, 30)
    halo.blendMode = "add"
    const view = new Container({
      children: [
        halo,
        out,
        mask,
        ripple,
        createPart(rim).view,
        ...lamps.map(({ one }) => one),
      ],
    })
    view.position.set(piece.x, piece.y - PORTHOLE.high)
    let taps = 0
    let heard = 0
    return {
      view,
      trembling: [out],
      told({ what }) {
        if (what === "knocks") taps = TAPS
        if (what === "taps") heard = 12
      },
      step() {
        taps = Math.max(0, taps - 1)
        heard = Math.max(0, heard - 1)
      },
      draw({ step }, alpha) {
        const time = step + alpha
        const { state, steps } = piece
        const isOpen = state === "open"
        // So many are lit as he has knocked, or the hero, so that one can count.
        const lit =
          state === "knocks"
            ? Math.floor(steps / KNOCK_EVERY) + 1
            : state === "listens"
              ? piece.spin
              : isOpen
                ? LAMPS
                : 0
        lamps.forEach(({ one, lit: glass, halo: glow }, i) => {
          glass.visible = i < lit
          glow.visible = i < lit
          glow.tint = opalTint(time + i * 40)
          glow.alpha = 0.6
          one.scale.set(i === lit - 1 && (taps > 0 || heard > 0) ? 1.3 : 1)
        })
        const knock = Math.sin((taps / TAPS) * Math.PI)
        stalks[0].rotation = -knock * 0.75 + Math.sin(time / 33) * 0.08
        stalks[1].rotation = Math.sin(time / 41 + 1) * 0.1
        const no = state === "frowns" ? Math.sin(steps * 0.32) * 7 : 0
        const listens = state === "listens" ? -6 : 0
        const leaves = isOpen ? Math.max(0, steps - 40) / LEAVES : 0
        snail.position.set(
          no + listens + leaves * 120,
          10 + Math.sin(time / 29) * 1.6 + (isOpen ? 6 : 0),
        )
        snail.rotation = state === "listens" ? -0.1 : 0
        ripple.visible = taps > 0
        ripple.position.set(-34, -14)
        ripple.scale.set(0.5 + (1 - taps / TAPS) * 1.1)
        ripple.alpha = taps / TAPS
        halo.tint = opalTint(time)
        halo.alpha = isOpen ? 0.4 : 0.14 + taps * 0.03
      },
      lights: () => [
        opalLight(
          piece.x,
          piece.y - PORTHOLE.high,
          piece.state === "open" ? 0.6 : 0.3,
          piece.steps,
          340,
        ),
      ],
    }
  },
})
