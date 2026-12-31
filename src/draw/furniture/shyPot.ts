import { Container, Graphics } from "pixi.js"
import { holeOf, POT } from "@/src/sim/furniture/shyPot"
import { mix } from "../between"
import { line, wash } from "../glass/brush"
import { lampEye } from "../glass/gaze"
import { createHalo } from "../glass/halo"
import type { Glass } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { arch, box, ellipse, limb } from "../glass/shapes"
import { OPAL, opalLight, opalTint, secretLook } from "../secrets/opal"
import { GILT, MILK, TIMBER } from "../secrets/paint"

const W = POT.width / 2
const H = POT.height
/** How high it stands on its feet. */
const FEET = 11

/** A flowerpot upside down, from its rim at 0 up. */
const pot: Glass = [
  {
    points: [-W + 3, -12, -W + 9, -H + FEET, W - 9, -H + FEET, W - 3, -12],
    colors: ["#d98a5a", "#c87848", "#e89c68"],
    isSharp: true,
    light: 1,
    outer: 5,
    inner: 2.4,
    cut: (x, y) => (x < -8 + y * 0.1 ? 0 : x < 12 ? 1 : 2),
    painted: {
      deep: "#7a3058",
      high: "#ffe0a8",
      round: 12,
      strokes: [
        // It has been dropped once, and mended with more love than skill.
        line([10, -H + FEET, 4, -42, 13, -32, 6, -14], 2.6),
        wash([-22, -46, -24, -16], 8, 0.35),
      ],
    },
  },
  {
    points: box(-W - 2, -14, POT.width + 4, 15),
    colors: ["#e89c68", "#d98a5a"],
    isSharp: true,
    light: 1.02,
    outer: 5,
    cut: (x) => (x < 4 ? 0 : 1),
    painted: { deep: "#7a3058", high: "#ffe0a8", round: 7 },
  },
]
/** What looks out from under the rim. */
const eyes: Glass = [
  {
    points: ellipse(0, -5, 21, 9, 20),
    colors: ["#2a1450"],
    light: 0.5,
    outer: 3,
    painted: {},
  },
  ...[-1, 1].flatMap((way) =>
    lampEye(
      {
        x: way * 9,
        y: -5,
        size: 5.8,
        color: "#ffcf5c",
        high: "#fff6c4",
        inward: way < 0 ? 1 : -1,
      },
      "wide",
    ),
  ),
]
const foot: Glass = [
  {
    points: [-6, 0, -7, -8, -2, -14, 6, -13, 14, -4, 15, 1],
    colors: ["#a8d08a", "#94c078"],
    light: 1,
    outer: 3.8,
    painted: { deep: "#2a5a5c", high: "#f0ffc0", round: 6 },
  },
]
/** From the hand at 0, out of the hole in the bottom of the pot. */
const flag: Glass = [
  {
    points: limb([0, 0, 2, -28, 1, -56], [3, 2.8, 2.4]),
    colors: ["#c48664"],
    light: 0.95,
    outer: 3,
    painted: TIMBER,
  },
  {
    points: [
      3, -56, 18, -61, 34, -53, 46, -57, 44, -34, 30, -31, 18, -37, 3, -32,
    ],
    colors: ["#ffffff", OPAL[1], OPAL[0]],
    light: 1.15,
    outer: 4,
    inner: 1.8,
    cut: (x) => (x < 17 ? 0 : x < 32 ? 1 : 2),
    painted: { ...MILK, strokes: [line([8, -46, 22, -50, 38, -45], 2)] },
  },
]
/** The way to where it lives, at 0. */
const hole: Glass = [
  {
    points: arch(0, 0, 74, 78),
    colors: ["#b8785a", "#a86a50", "#c48664"],
    light: 0.92,
    outer: 4.6,
    inner: 2.2,
    cut: (x, y) => Math.floor(Math.atan2(y + 38, x) * 2.2 + 20),
    painted: { ...TIMBER, round: 8 },
  },
  {
    points: arch(0, 0, 52, 64),
    colors: ["#2a1450"],
    light: 0.5,
    outer: 3.4,
    painted: {},
  },
  // The number of the house
  {
    points: ellipse(0, -72, 8, 8, 12),
    colors: ["#ffd564"],
    light: 1.05,
    outer: 3,
    painted: { ...GILT, strokes: [line([-3, -73, 2, -76, 2, -68], 2.4)] },
  },
]
const lit: Glass = [
  {
    points: arch(0, -1, 50, 62),
    colors: ["#ffe08a", "#ffd070"],
    light: 1.35,
    outer: 0,
    cut: (_, y) => (y < -30 ? 0 : 1),
    painted: { deep: "#e09050", high: "#fffbe0", round: 16 },
  },
]

export const shyPot = secretLook({
  glasses: [pot, eyes, foot, flag, hole, lit],
  create(piece) {
    const home = new Container({ children: [createPart(hole).view] })
    const lamp = createPart(lit).view
    const homeHalo = createHalo(lit, 40)
    homeHalo.blendMode = "add"
    home.addChild(homeHalo, lamp)
    home.position.set(holeOf(piece), piece.homeY)
    const feet = [-13, 13].map((x) => {
      const one = createPart(foot).view
      one.x = x
      return one
    })
    const clay = createPart(pot).view
    const face = createPart(eyes).view
    const white = createPart(flag).view
    const halo = createHalo(flag.slice(1), 24)
    halo.blendMode = "add"
    const banner = new Container({ children: [halo, white] })
    banner.y = -H + FEET + 6
    const body = new Container({ children: [banner, clay, face] })
    const mover = new Container({ children: [...feet, body] })
    /** What it hangs out once it is safe, so that everybody knows whom to thank. */
    const thanks = createPart(flag).view
    thanks.position.set(44, 0)
    home.addChild(thanks)
    const view = new Container({ children: [home, mover] })
    const drops = new Graphics()
      .ellipse(-W - 4, -H + 4, 3.4, 6)
      .ellipse(W + 4, -H - 2, 3.4, 6)
      .fill("#c8ecff")
      .stroke({ color: "#1c1040", width: 2.5 })
    body.addChild(drops)
    let lifts = 0
    return {
      view,
      trembling: [body],
      step() {
        const isUp = ["tiptoes", "flees", "begs"].includes(piece.state)
        lifts += (Number(isUp) - lifts) * 0.2
      },
      draw({ step }, alpha) {
        const time = step + alpha
        const { state, steps } = piece
        const isHome = state === "home"
        const isGone = state === "gone"
        mover.visible = !isHome && !isGone
        mover.position.set(mix(piece.wasX, piece.x, alpha), piece.y)
        const way = piece.vx || 1
        mover.scale.x = way
        const pace = state === "flees" ? 0.7 : 0.2
        const walks = state === "tiptoes" || state === "flees"
        feet.forEach((one, i) => {
          const part = Math.sin(time * pace + i * Math.PI)
          one.x = (i ? 13 : -13) + (walks ? part * 9 : 0)
          one.y = walks
            ? Math.min(0, Math.cos(time * pace + i * Math.PI)) * 7
            : 0
          one.visible = lifts > 0.1
        })
        body.y =
          -FEET * lifts + (walks ? Math.abs(Math.sin(time * pace)) * -3 : 0)
        body.x = state === "ducks" ? Math.sin(time * 1.3) * 1.1 : 0
        body.rotation = walks ? Math.sin(time * pace) * 0.06 : 0
        face.visible = lifts > 0.35 || Math.floor(time) % 150 < 30
        // It waves with all its might if one is about to strike again.
        banner.rotation =
          state === "begs"
            ? Math.sin(steps * 0.42) * 0.5
            : Math.sin(time / 26) * 0.09 - 0.1
        banner.y = -H + FEET + (state === "ducks" ? 18 : 6)
        drops.visible = state === "begs" || state === "flees"
        lamp.visible = isHome
        homeHalo.visible = isHome
        homeHalo.tint = "#ffd98a"
        homeHalo.alpha = 0.4
        thanks.visible = isHome
        thanks.rotation = 0.12 + Math.sin(time / 30) * 0.05
        halo.tint = opalTint(time)
        halo.alpha = 0.3
      },
      lights: () => [
        piece.state === "home"
          ? {
              x: holeOf(piece),
              y: piece.y - 30,
              reach: 260,
              strength: 0.6,
              color: [1, 0.8, 0.45] as const,
            }
          : opalLight(
              piece.x,
              piece.y - H,
              piece.state === "gone" ? 0 : 0.3,
              piece.steps,
              260,
            ),
      ],
    }
  },
})
