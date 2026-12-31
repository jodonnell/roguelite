import { Container, Graphics } from "pixi.js"
import {
  EATS_STEPS,
  GOES_STEPS,
  HATCH,
  mateOfHatch,
} from "@/src/sim/furniture/supperHatch"
import { clamp01, smooth } from "../between"
import { line, ring, wash } from "../glass/brush"
import { fan } from "../glass/cuts"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { arch, box, ellipse, limb } from "../glass/shapes"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"
import { GILT, MILK, STEEL, TIMBER } from "../secrets/paint"

const { sill, width: WIDE, height: TALL } = HATCH
const FLOOR = -sill
const TOP = FLOOR - TALL
/** Where the rope is, beside the hole. */
const ROPE = WIDE / 2 + 26
const WHEEL = TOP - 14

const hole: Glass = [
  {
    points: arch(0, FLOOR, WIDE, TALL),
    colors: ["#241a4c", "#2c2058", "#1e1642"],
    isSharp: true,
    light: 0.62,
    outer: 0,
    inner: 2,
    cut: (x, y) => Math.floor((y + 300) / 26) * 7 + Math.floor((x + 80) / 40),
    painted: { deep: "#0c0828", high: "#5a4a9c", round: 26 },
  },
]
/** A frame with a wide lip, where many plates have been. */
const frame: Glass = [
  ...[-1, 1].map((way) => ({
    points: box(
      way < 0 ? -WIDE / 2 - 13 : WIDE / 2 - 1,
      TOP + WIDE / 2 - 4,
      14,
      TALL - WIDE / 2 + 6,
    ),
    colors: ["#b8785a", "#a86a50"],
    isSharp: true,
    light: 0.95,
    outer: 4.6,
    inner: 2,
    cut: (_: number, y: number) => Math.floor(-y / 36),
    painted: { ...TIMBER, round: 6 },
  })),
  {
    points: [
      ...arch(0, FLOOR - TALL + WIDE / 2, WIDE + 26, WIDE / 2 + 13).slice(
        2,
        -2,
      ),
      ...ring(0, TOP + WIDE / 2, WIDE / 2 - 1, WIDE / 2 - 1, 0, -Math.PI),
    ],
    colors: ["#c48664", "#a86a50", "#b8785a"],
    isSharp: true,
    light: 0.98,
    outer: 4.6,
    inner: 2.2,
    cut: fan(0, TOP + WIDE / 2, 14),
    painted: { ...TIMBER, round: 6 },
  },
  {
    points: [-76, FLOOR - 4, 76, FLOOR - 4, 70, FLOOR + 11, -70, FLOOR + 11],
    colors: ["#ffd564", "#ffc23e", "#f0b040"],
    isSharp: true,
    light: 1,
    outer: 4.6,
    inner: 2,
    cut: (x) => Math.floor((x + 90) / 48),
    painted: GILT,
  },
  ...[-1, 1].map((way) => ({
    points: [
      way * 58,
      FLOOR + 10,
      way * 38,
      FLOOR + 10,
      way * 48,
      FLOOR + 22,
      way * 58,
      FLOOR + 38,
    ],
    colors: ["#a86a50"],
    light: 0.9,
    outer: 4,
    painted: TIMBER,
  })),
]
const tray: Glass = [
  {
    points: [-42, -7, 42, -7, 34, 0, -34, 0],
    colors: ["#c4cef4", "#a8b4e4"],
    light: 1.02,
    outer: 4,
    cut: (x) => (x < 6 ? 0 : 1),
    painted: { ...STEEL, round: 4 },
  },
]
/** Six blackbirds were asked, and have declined. */
const pie: Glass = [
  {
    points: [-27, -8, -31, -20, -14, -31, 14, -31, 31, -20, 27, -8],
    colors: ["#f0a850", "#ffc870", "#e89844"],
    light: 1.16,
    outer: 4.4,
    inner: 2,
    cut: (x) => (x < -9 ? 0 : x < 11 ? 1 : 2),
    painted: {
      deep: "#94402c",
      high: "#fff0b0",
      round: 10,
      strokes: [
        line([-20, -22, -8, -26, 0, -21, 9, -26, 20, -22], 2.4),
        line([-4, -29, 0, -25, 4, -29], 2.2),
      ],
    },
  },
  {
    points: [-33, -10, 33, -10, 27, -4, -27, -4],
    colors: ["#eef2ff"],
    isSharp: true,
    light: 1.05,
    outer: 3.4,
    painted: { deep: "#6a78c0", high: "#ffffff", round: 4 },
  },
]
const lid: Glass = [
  {
    points: [-35, 0, -33, -20, -20, -38, 0, -44, 20, -38, 33, -20, 35, 0],
    colors: ["#c4cef4", "#e4eaff", "#a8b4e4"],
    light: 1.06,
    outer: 4.8,
    inner: 2,
    cut: (x, y) => (x + y * 0.3 < -20 ? 0 : x < 14 ? 1 : 2),
    painted: {
      ...STEEL,
      strokes: [
        wash([-21, -10, -16, -27, -6, -36], 7, 0.7, "light"),
        line([-32, -7, 0, -3, 32, -7], 2.2),
      ],
    },
  },
  {
    points: ellipse(0, -49, 7, 7, 14),
    colors: [OPAL[1], OPAL[3]],
    light: 1.35,
    outer: 3.6,
    cut: (x) => (x < 0 ? 0 : 1),
    painted: MILK,
  },
]
const curl: Glass = [
  {
    points: limb([0, 0, 8, -13, -6, -27, 5, -42], [2, 3.6, 3, 1]),
    colors: ["#fff4e0"],
    light: 1.05,
    outer: 0,
  },
]
const wheel: Glass = [
  {
    points: ellipse(0, 0, 15, 15, 22),
    colors: ["#ffd564", "#f0b040"],
    light: 1,
    outer: 4,
    inner: 1.8,
    cut: fan(0, 0, 6),
    painted: { ...GILT, round: 5 },
  },
]
/** What balances a supper: about as much flour. */
const sack: Glass = [
  {
    points: [
      -8, 0, 8, 0, 6, 9, 19, 20, 22, 40, 12, 50, -12, 50, -22, 40, -19, 20, -6,
      9,
    ],
    colors: ["#d8b890", "#c4a07c"],
    light: 0.98,
    outer: 4.4,
    inner: 2,
    cut: (x, y) => (x < Math.sin(y / 9) * 4 ? 0 : 1),
    painted: {
      deep: "#6a3a5c",
      high: "#fff0d0",
      round: 12,
      strokes: [
        line([-7, 8, 0, 10, 7, 8], 3, { width: [2, 3, 2] }),
        line([-3, 14, -9, 24], 1.8),
        line([3, 14, 8, 26], 1.8),
      ],
    },
  },
]
/** Where the rope has worn thin: it hangs by a few threads. */
const knot: Glass = [
  {
    points: [
      -3, -15, 3, -15, 8, -5, 3, 1, 9, 9, 3, 16, -3, 16, -8, 8, -3, 1, -9, -6,
    ],
    colors: [OPAL[3], OPAL[1]],
    light: 1.24,
    outer: 3.2,
    inner: 1.4,
    cut: (_, y) => (y < 1 ? 0 : 1),
    painted: MILK,
  },
]
const lamp: Glass = [
  {
    points: ellipse(0, 0, 7.5, 7.5, 14),
    colors: [OPAL[3]],
    light: 1.4,
    outer: 3.2,
    painted: MILK,
  },
]
const dark: Glass = [
  {
    points: ellipse(0, 0, 7.5, 7.5, 14),
    colors: ["#5a4a90"],
    light: 0.75,
    outer: 3.2,
    painted: { deep: "#2a1c5c", high: "#a090d8", round: 4 },
  },
]

const CORD = { color: 0xd8b078, width: 4.5 }
const EDGE = { color: 0x241430, width: 10 }

export const supperHatch = secretLook({
  glasses: [hole, frame, tray, pie, lid, curl, wheel, sack, knot, lamp, dark],
  create(piece, run) {
    // One of them is upstairs of the other, as far as a rope is concerned.
    const goesTo = piece.vx > run.at ? 1 : -1
    const cover = createPart(lid).view
    const curls = [-12, 9].map((x) => {
      const one = createPart(curl).view
      one.x = x
      return one
    })
    const food = createPart(pie).view
    const halo = createHalo(lid, 40)
    halo.blendMode = "add"
    const supper = new Container({
      children: [halo, createPart(tray).view, food, ...curls, cover],
    })
    const shaft = new Graphics()
    shaft.poly([...arch(0, FLOOR, WIDE, TALL)]).fill("#ffffff")
    const inside = new Container({
      children: [createPart(hole).view, supper],
      mask: shaft,
    })
    const rope = new Graphics()
    const weight = createPart(sack).view
    const worn = createPart(knot).view
    const pulley = createPart(wheel).view
    pulley.position.set(ROPE, WHEEL)
    const lamps = [-1, 1].map((way) => {
      const lit = createPart(lamp).view
      const one = new Container({ children: [createPart(dark).view, lit] })
      one.position.set(0, TOP - 32 + way * 11)
      return { one, lit, way }
    })
    const view = new Container({
      children: [
        shaft,
        inside,
        createPart(frame).view,
        rope,
        pulley,
        weight,
        worn,
        ...lamps.map(({ one }) => one),
      ],
    })
    view.position.set(piece.x, piece.y)
    let hangs = 0
    let sway = 0
    let falls = piece.state === "cut" ? 1 : 0
    return {
      view,
      trembling: [weight, worn],
      told({ what }) {
        if (what === "rattles" || what === "goes") sway = 1
      },
      step() {
        sway *= 0.965
        const goal = piece.state === "away" ? 1 : 0
        hangs += (goal - hangs) * 0.12
        if (piece.state === "cut") falls = Math.min(1, falls + 0.07)
      },
      draw(now, alpha) {
        const time = now.step + alpha
        const { state } = piece
        const steps = piece.steps + alpha
        const goes = state === "goes" ? (steps / GOES_STEPS) ** 1.7 : 0
        const comes = state === "here" ? 1 - smooth(steps / 26) : 0
        const isIn = ["here", "goes", "held", "eaten"].includes(state)
        supper.visible = isIn
        // It pulls and pulls, and sits down again.
        const pulls =
          state === "held"
            ? Math.abs(Math.sin(steps * 0.32)) * 16 * clamp01(1 - steps / 44)
            : 0
        supper.y =
          FLOOR - 4 + goesTo * (goes + comes) * (TALL + 30) + goesTo * pulls
        supper.rotation = pulls * 0.006 * Math.sin(steps * 0.8)
        const opens = state === "eaten" ? smooth((steps - 4) / 26) : 0
        cover.position.set(opens * 34, -6 - opens * 44)
        cover.rotation = opens * 0.7
        cover.alpha = 1 - clamp01((steps - 40) / 20) * Number(state === "eaten")
        food.visible = !(state === "eaten" && steps > EATS_STEPS)
        curls.forEach((one, i) => {
          const part = (time / 74 + i * 0.5) % 1
          one.y = -40 - part * 26 - opens * 6
          one.alpha =
            Math.sin(part * Math.PI) * (food.visible ? 0.55 + opens * 0.4 : 0)
          one.scale.x = Math.sin(time / 15 + i * 2)
        })
        halo.tint = opalTint(time)
        halo.alpha = 0.3 + opens * 0.4
        halo.visible = food.visible

        const swing =
          Math.sin(time / 19) * (0.02 + hangs * 0.05) +
          sway * 0.12 * Math.sin(time / 4)
        const drop = falls ** 2
        // The other end of the rope: down with the sack while the supper is up.
        const low = WHEEL + 54 + hangs * 26 - pulls * 0.8
        const x = ROPE + Math.sin(swing) * 70
        const isCut = state === "cut"
        rope.clear()
        const run = (points: readonly number[]) => {
          for (const { color, width } of [EDGE, CORD]) {
            rope.moveTo(points[0], points[1])
            for (let i = 2; i < points.length; i += 2)
              rope.lineTo(points[i], points[i + 1])
            rope.stroke({ color, width, cap: "round", join: "round" })
          }
        }
        run([0, TOP - 2, 10, WHEEL - 12, ROPE, WHEEL - 15])
        if (isCut) run([ROPE + 14, WHEEL, ROPE + 16, WHEEL + 20])
        else run([ROPE + 14, WHEEL, x + 14, low])
        worn.visible = !isCut
        worn.position.set((ROPE + x) / 2 + 14, (WHEEL + low) / 2 + 6)
        worn.rotation = -swing
        const isBegging = state === "away" ? 0.12 : 0.03
        worn.scale.set(1 + Math.sin(time / 9) * isBegging)
        weight.position.set(x + 14, low + (-50 - low) * drop)
        weight.rotation = -swing * (1 - drop) + drop * 0.24
        const mate = mateOfHatch(now, piece)
        const isHere = isIn && state !== "goes"
        for (const { lit, way } of lamps) {
          lit.visible =
            state !== "eaten" &&
            mate?.state !== "eaten" &&
            (way === goesTo) !== isHere
        }
        pulley.rotation = goes * 5 * goesTo - hangs * 0.6
      },
      lights: () => [
        opalLight(
          piece.x,
          piece.y - sill - 50,
          piece.state === "away" || piece.state === "cut" ? 0.24 : 0.62,
          piece.steps,
          330,
        ),
      ],
    }
  },
})
