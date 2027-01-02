import { Container, Graphics } from "pixi.js"
import { ceilingAbove } from "@/src/sim/grid"
import { BASKET } from "@/src/sim/furniture/washBasket"
import { RIDE_STEPS, RINGS } from "@/src/sim/homeward"
import type { Run } from "@/src/sim/state"
import { mix } from "../between"
import { line, wash } from "../glass/brush"
import { fan } from "../glass/cuts"
import { createHalo } from "../glass/halo"
import type { Glass, Shape } from "../glass/paintPart"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { CHINA, GILT, PLINTH } from "../secrets/paint"
import { createSpring } from "../spring"
import type { FurnitureLook } from "./figure"

const WICKER = ["#c98a4c", "#dba05c", "#b87a42", "#e4b06c"]
const LINEN = ["#fff2dc", "#f4e4cc", "#fffaf0", "#e8dcd4"]
const STRIPE = ["#cfc6f4", "#bdb2ea"]
const COPPER = ["#e09458", "#eca86c", "#cc8048"]
const WICKER_PAINT = { ...PLINTH, high: "#ffe2a8", round: 14 }

const HALF = BASKET.width / 2 - 7
/** So high its front is, and so high the ropes meet. */
const RIM = 58
const KNOT = 232

/** Woven of canes that cross each other. */
const weave = (x: number, y: number) =>
  Math.floor((x + y + 600) / 24) * 53 + Math.floor((x - y + 600) / 24)
const front: Glass = [
  {
    points: [-HALF, -RIM, HALF, -RIM, HALF - 14, -4, -HALF + 14, -4],
    colors: WICKER,
    isSharp: true,
    light: 0.92,
    outer: 6,
    inner: 2.2,
    cut: weave,
    painted: {
      ...WICKER_PAINT,
      strokes: [wash([-HALF + 18, -10, HALF - 18, -10], 13, 0.45)],
    },
  },
  // A sheet hangs over the rim, as somebody was in a hurry.
  {
    points: [
      16,
      -RIM - 7,
      58,
      -RIM - 7,
      61,
      -24,
      50,
      -14,
      37,
      -22,
      24,
      -12,
      14,
      -25,
    ],
    colors: LINEN,
    light: 1.04,
    outer: 4,
    inner: 1.6,
    cut: (x) => Math.floor((x - 16) / 15),
    painted: {
      ...CHINA,
      strokes: [
        line([28, -58, 26, -36, 29, -22], 3, { strength: 0.5 }),
        line([44, -58, 46, -38, 43, -26], 3, { strength: 0.5 }),
      ],
    },
  },
  {
    points: limb([-HALF - 3, -RIM, 0, -RIM + 3, HALF + 3, -RIM], [8]),
    colors: WICKER,
    light: 1.02,
    outer: 5,
    inner: 2,
    cut: (x) => Math.floor((x + 200) / 19),
    painted: { ...GILT, deep: "#7a4040" },
  },
]
/** What is seen over the rim: its other side, and all the washing. */
const back: Glass = [
  {
    points: [
      -HALF,
      -RIM,
      -HALF + 5,
      -RIM - 18,
      HALF - 5,
      -RIM - 18,
      HALF,
      -RIM,
    ],
    colors: ["#8a5a44", "#9a684c"],
    isSharp: true,
    light: 0.62,
    outer: 5,
    inner: 2,
    cut: weave,
    painted: WICKER_PAINT,
  },
  {
    points: [-70, -50, -66, -76, -46, -90, -22, -82, -8, -70, -6, -50],
    colors: LINEN,
    light: 1.02,
    outer: 4.4,
    inner: 1.8,
    cut: fan(-40, -40, 9),
    painted: CHINA,
  },
  {
    points: [8, -50, 6, -74, 26, -88, 52, -84, 68, -70, 70, -50],
    colors: STRIPE,
    light: 1,
    outer: 4.4,
    inner: 1.8,
    cut: (x, y) => Math.floor((x + y * 0.4 + 200) / 13),
    painted: CHINA,
  },
]
/** The two ropes that hold it, and the knot of them. */
const ropes: Glass = [
  ...[-1, 1].map((way): Shape => ({
    points: limb([way * HALF, -RIM, way * 8, -KNOT], [4.4]),
    colors: ["#f0d8a4", "#dcc088"],
    light: 0.92,
    outer: 3.6,
    inner: 1.4,
    cut: (_, y) => Math.floor((y + 400) / 13),
  })),
  {
    points: ellipse(0, -KNOT - 4, 14, 12, 14),
    colors: ["#f0d8a4"],
    light: 0.98,
    outer: 4,
    painted: GILT,
  },
]
/** All of it but what hangs from the ropes, for the page of the family. */
export const washing: Glass = [...back, ...front]
/** The bell, from its top on. */
const bell: Glass = [
  {
    points: ellipse(0, 45, 7, 8, 12),
    colors: ["#8c88b8"],
    light: 0.8,
    outer: 3.4,
  },
  {
    points: [-6, 0, 6, 0, 15, 9, 18, 28, 27, 41, -27, 41, -18, 28, -15, 9],
    colors: COPPER,
    light: 1,
    outer: 4.4,
    inner: 1.8,
    cut: (x) => Math.floor((x + 40) / 13),
    painted: { ...GILT, high: "#fff0c8" },
  },
]
/** A sock on a peg. Each ring of the bell warms another. */
const sockOf = (light: number, colors: readonly string[]): Glass => [
  {
    points: [-8, 2, 8, 2, 8, 24, 20, 32, 20, 42, 4, 44, -8, 34],
    colors,
    light,
    outer: 3.6,
    inner: 1.4,
    cut: (_, y) => (y < 11 ? 0 : 1),
    painted: { ...CHINA, round: 7 },
  },
  {
    points: box(-3, -7, 6, 16),
    colors: ["#e4b06c"],
    isSharp: true,
    light: 0.9,
    outer: 2.6,
  },
]
const cold = sockOf(0.62, ["#8c9cc8", "#7488b8"])
const warm = sockOf(1.25, ["#fff4c4", "#ffdc84"])
/** The chute under the roof, out of which it comes. Its upper edge is at 0. */
const chute: Glass = [
  {
    points: [-70, -4, 70, -4, 104, 66, -104, 66],
    colors: ["#8a5a4c", "#9c6a54", "#7c4e48"],
    isSharp: true,
    light: 0.8,
    outer: 6,
    inner: 2.4,
    cut: (x, y) => Math.floor((x / (1 + y / 140) + 200) / 27),
    painted: {
      ...PLINTH,
      high: "#ffd8a0",
      round: 10,
      strokes: [wash([-70, 8, 70, 8], 16, 0.5)],
    },
  },
  {
    points: limb([-110, 66, 0, 70, 110, 66], [7]),
    colors: ["#d89c58", "#c88a4c"],
    light: 1,
    outer: 5,
    inner: 2,
    cut: (x) => Math.floor((x + 200) / 34),
    painted: { ...GILT, deep: "#7a4040" },
  },
]
/** The light of home that comes down through it. */
const within: Glass = [
  {
    points: ellipse(0, 70, 96, 13, 26),
    colors: ["#fff0c4", "#ffe4a0", "#fff8dc"],
    light: 1.25,
    outer: 0,
    inner: 1.6,
    cut: fan(0, 70, 14),
    painted: { deep: "#d89a64", high: "#fffdf0", round: 8 },
  },
]

/** How far along the ropes each sock hangs, on which side. */
const PEGS = [
  { way: -1, part: 0.42 },
  { way: 1, part: 0.42 },
  { way: -1, part: 0.72 },
  { way: 1, part: 0.72 },
]

/** For how much of the way home whoever sits in it has sat there. */
const wayOf = ({ homeward: { ride }, ending }: Run) =>
  ending === "home" ? 1 : ride ? ride.steps / RIDE_STEPS : 0

export const washBasket: FurnitureLook = {
  glasses: [front, back, ropes, bell, cold, warm, chute, within],
  create(piece, run) {
    const top = ceilingAbove(run.rooms[run.at].grid, piece.x, piece.y - 90)
    const rope = new Graphics()
    const light = createPart(within).view
    const halo = createHalo(within, 90)
    halo.blendMode = "add"
    // A halo has a place of its own around its glass.
    const glow = new Container({ children: [halo] })
    const shaft = new Graphics()
    shaft.blendMode = "add"
    // From across the room it is the washing that shines.
    const shine = createHalo(washing, 70)
    shine.blendMode = "add"
    const ringer = createPart(bell).view
    const socks = PEGS.map(({ way, part }) => {
      const both = [cold, warm].map((one) => createPart(one).view)
      const sock = new Container({ children: both })
      sock.position.set(way * mix(HALF, 8, part), mix(-RIM, -KNOT, part))
      return { sock, warm: both[1] }
    })
    const hung = new Container({
      children: [
        shine,
        createPart(back).view,
        createPart(ropes).view,
        ringer,
        ...socks.map(({ sock }) => sock),
      ],
    })
    const near = new Container({ children: [createPart(front).view] })
    ringer.position.set(0, -KNOT + 8)
    const mouth = createPart(chute).view
    for (const one of [light, glow, mouth]) one.position.set(piece.x, top)
    const dip = createSpring(0, { stiffness: 0.09, damping: 0.86 })
    const sway = createSpring(0, { stiffness: 0.012, damping: 0.97 })
    let rings = 0
    let swing = 0
    let isIn = false
    const behind = new Container({
      children: [shaft, glow, light, rope, hung, near],
    })
    const before = new Container({ children: [mouth] })
    return {
      view: behind,
      front: before,
      told({ what }) {
        if (what === "takes") {
          rings = 0
          dip.kick(5)
        }
        if (what === "rings") {
          rings += 1
          swing = 1
          dip.kick(-1.6)
        }
        if (what === "drops" || what === "lets") {
          rings = 0
          dip.kick(what === "drops" ? -9 : -4)
          sway.kick(what === "drops" ? 0.05 : 0.015)
        }
        if (what === "hoists") {
          rings = RINGS
          swing = 1
        }
      },
      step(now) {
        isIn = wayOf(now) > 0
        dip.step(isIn ? 3 : 0)
        sway.step(0)
        swing *= 0.972
      },
      draw(now, alpha) {
        const time = now.step + alpha
        const isGoing = now.ending === "home"
        const { hero } = now
        const y = isGoing ? mix(hero.wasY, hero.y, alpha) : piece.y + dip.now()
        const turn =
          sway.now() + Math.sin(time / 70) * (isIn && !isGoing ? 0.004 : 0.012)
        // It hides nobody's feet, unless they are in it.
        const place = isIn || isGoing ? before : behind
        if (near.parent !== place)
          place.addChildAt(near, place === before ? 0 : 5)
        for (const one of [hung, near]) {
          // It hangs from its knot, so that is where it turns.
          one.pivot.y = -KNOT
          one.position.set(piece.x, y - KNOT)
          one.rotation = turn
        }
        ringer.rotation = Math.sin(time * 0.34) * swing * 0.6
        socks.forEach(({ sock, warm: lit }, i) => {
          lit.alpha = i < rings ? 1 : 0
          sock.rotation = Math.sin(time / 41 + i * 1.7) * 0.07 - turn
        })
        const along = wayOf(now)
        glow.alpha = 0.35 + along * 0.65
        shine.alpha = 0.3 + 0.08 * Math.sin(time / 38) + along * 0.3
        // The light comes down further with each ring.
        shaft.clear()
        const foot = piece.y - 4
        for (const wide of [1, 0.62]) {
          shaft
            .poly([
              piece.x - 92 * wide,
              top + 68,
              piece.x + 92 * wide,
              top + 68,
              piece.x + 128 * wide,
              foot,
              piece.x - 128 * wide,
              foot,
            ])
            .fill({ color: "#ffdf9c", alpha: 0.035 + along * 0.075 })
        }
        rope.clear()
        for (const [color, width] of [
          ["#1a1236", 10],
          ["#ecd09a", 5],
        ] as const) {
          rope
            .moveTo(piece.x, y - KNOT)
            .lineTo(piece.x, Math.min(top, y - KNOT))
            .stroke({ color, width })
        }
      },
      lights: () => [
        {
          x: piece.x,
          y: piece.y - 130,
          reach: 360 + wayOf(run) * 160,
          color: [1, 0.86, 0.62],
          strength: 0.55 + swing * 0.3 + wayOf(run) * 0.25,
        },
      ],
    }
  },
}
