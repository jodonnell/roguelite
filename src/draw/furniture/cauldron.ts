import { Container } from "pixi.js"
import { POT, WAVE } from "@/src/sim/furniture/cauldron"
import { CELL } from "@/src/sim/grid"
import { mix } from "../between"
import { fan, shards, strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import type { Glass, Shape } from "../glass/paintPart"
import { box, ellipse, limb } from "../glass/shapes"
import { oval } from "../things/shapes"
import { dimmed } from "./dimmed"
import type { FurnitureLook } from "./figure"
import { lip } from "./lip"

const IRON = ["#5c5a7c", "#666488", "#525072", "#706e92"]
const SOUP = ["#b4c456", "#a4b44a", "#c4d066"]
const FOAM = ["#e4e8a4", "#d8de90"]
/** The pins that it hangs by are so high over the floor. */
const PINS = 3.9 * CELL
const TOP = PINS - POT.high
const LOW = PINS - POT.low
const H = POT.half
/** How high over the pins the hook is, and the beam. */
const HOOK = 5.6 * CELL
const BEAM = 20 * CELL - PINS

const pot: Glass = [
  ...[-1, 1].map((side): Shape => ({
    points: [side * 130, LOW - 26, side * 178, LOW - 58, side * 176, LOW + 12],
    colors: IRON,
    isSharp: true,
    light: 0.5,
    outer: 6,
  })),
  {
    points: [
      -H + 20,
      TOP + 34,
      -H + 2,
      -20,
      -H + 16,
      70,
      -150,
      LOW - 22,
      0,
      LOW,
      150,
      LOW - 22,
      H - 16,
      70,
      H - 2,
      -20,
      H - 20,
      TOP + 34,
    ],
    colors: IRON,
    light: 0.54,
    outer: 9,
    cut: (x, y) =>
      (y < -58 ? 0 : y < 78 ? 1 : 2) * 9 +
      Math.floor((x + 600) / (y < 78 ? 172 : 400)),
  },
  // Years, scratched into it, five by five
  ...[-178, -104, 62, 134].flatMap((x): Shape[] => [
    ...[0, 14, 28, 42].map((by): Shape => ({
      points: limb([x + by, -48, x + by - 3, -8], [3.4]),
      colors: ["#a8a4c4"],
      isSharp: true,
      light: 0.62,
      outer: 0,
    })),
    {
      points: limb([x - 10, -14, x + 52, -42], [3.4]),
      colors: ["#a8a4c4"],
      isSharp: true,
      light: 0.62,
      outer: 0,
    },
  ]),
  ...[-190, -138, 138, 190].map((x): Shape => ({
    points: oval(x, -80, 8),
    colors: ["#a8a4c4"],
    light: 0.7,
    outer: 4,
  })),
]
const rim: Glass = [
  {
    points: box(-H, TOP + 8, H * 2, 30),
    colors: IRON,
    isSharp: true,
    light: 0.62,
    outer: 6,
    cut: strips(0, 66),
  },
  lip(-H, -H + 1.5 * CELL, TOP),
  lip(H - 1.5 * CELL, H, TOP),
]
/** From the middle of what is seen of it. */
const soup: Glass = [
  {
    points: ellipse(0, 0, H - 84, 25, 26),
    colors: SOUP,
    light: 0.86,
    outer: 6,
    cut: shards(64, 4),
  },
  {
    points: box(-74, -16, 40, 13),
    colors: ["#e8a040"],
    light: 0.84,
    outer: 4,
  },
  {
    points: oval(52, -8, 20, 10),
    colors: ["#f0ecc8"],
    light: 0.86,
    outer: 4,
    cut: (x) => (x < 52 ? 0 : 1),
  },
]
const bubble: Glass = [
  { points: oval(0, 0, 13, 13, 12), colors: FOAM, light: 0.94, outer: 4 },
]
const link: Glass = [
  { points: oval(0, 0, 11, 26, 12), colors: ["#8a86a8"], light: 0.6, outer: 5 },
  {
    points: oval(0, 0, 3.5, 15, 10),
    colors: ["#1c1a34"],
    light: 0.2,
    outer: 2,
  },
]
/** It hangs by one pin, about which it tips. */
const bail: Glass = [
  {
    points: limb([0, -HOOK + 20, 0, -120, 0, 0], [9, 13, 17]),
    colors: ["#8a86a8", "#7c7898"],
    isSharp: true,
    light: 0.6,
    outer: 6,
    cut: (_, y) => Math.floor(y / 74),
  },
  {
    points: oval(0, 0, 36, 36, 14),
    colors: ["#c89444", "#b88438"],
    light: 0.72,
    outer: 7,
    cut: fan(0, 0, 8),
  },
]
/** What runs out of it, from its lip at 0 down to the floor. */
const FALL = 3.1 * CELL
const stream: Glass = [
  {
    points: [
      -40,
      -10,
      10,
      -22,
      40,
      10,
      52,
      80,
      50,
      FALL,
      -16,
      FALL,
      -4,
      90,
      -14,
      34,
    ],
    colors: SOUP,
    light: 0.84,
    outer: 7,
    cut: (x, y) => Math.floor((x + 60 + Math.sin(y / 40) * 6) / 24),
  },
]
const flame: Glass = [
  {
    points: [0, -78, 22, -40, 30, -14, 16, 6, -16, 6, -30, -14, -16, -34],
    colors: ["#f0b040", "#e8a034"],
    light: 0.8,
    outer: 5,
    cut: (x) => (x < 0 ? 0 : 1),
  },
  {
    points: [2, -40, 12, -14, 6, 2, -8, 2, -12, -14],
    colors: ["#fff0b0"],
    light: 1,
    outer: 2,
  },
]

const W = WAVE.half
const TALL = WAVE.high
/** It goes to the right. Its foot is at 0. */
const wave: Glass = [
  {
    points: [
      -W * 3.4,
      0,
      -W * 2.4,
      -22,
      -W * 1.4,
      -54,
      -W * 0.8,
      -TALL + 6,
      W * 0.4,
      -TALL + 4,
      W * 1.14,
      -TALL + 26,
      W * 1.3,
      -TALL + 60,
      W * 0.86,
      -TALL + 50,
      W * 0.7,
      -34,
      W * 1.1,
      0,
    ],
    colors: SOUP,
    light: 0.8,
    outer: 7,
    cut: (x, y) => Math.floor((x * 0.8 + y * 1.1 + 900) / 46),
  },
  {
    points: [
      -W * 0.9,
      -TALL + 4,
      0,
      -TALL - 6,
      W * 0.9,
      -TALL + 6,
      W * 1.36,
      -TALL + 40,
      W * 1.2,
      -TALL + 74,
      W * 0.94,
      -TALL + 40,
      W * 0.3,
      -TALL + 24,
      -W * 0.7,
      -TALL + 26,
    ],
    colors: FOAM,
    light: 0.94,
    outer: 5,
    cut: strips(0.1, 32),
  },
  {
    points: [-30, -52, 26, -66, 30, -52, -26, -34],
    colors: ["#e8a040", "#d89038"],
    light: 0.84,
    outer: 4.5,
    cut: strips(0, 20),
  },
  {
    points: oval(-92, -32, 17, 15),
    colors: ["#f0ecc8"],
    light: 0.86,
    outer: 4,
  },
  lip(-W, W, -TALL),
]

export const cauldron: FurnitureLook = dimmed({
  glasses: [pot, rim, soup, bubble, link, bail, flame, stream, wave],
  create(piece) {
    const chain = Array.from(
      { length: Math.ceil((BEAM - HOOK) / 40) },
      (_, i) => {
        const part = createPart(link).view
        part.y = -BEAM + 24 + i * 40
        return part
      },
    )
    const flames = [-124, -66, -4, 58, 118].map((x) => {
      const part = createPart(flame).view
      part.position.set(x, PINS - 6)
      return part
    })
    const surface = createPart(soup).view
    const bubbles = [-92, -30, 24, 96].map((x) => {
      const part = createPart(bubble).view
      part.x = x
      return part
    })
    const inside = new Container({ children: [surface, ...bubbles] })
    const vessel = new Container({
      children: [createPart(pot).view, inside, createPart(rim).view],
    })
    const handle = createPart(bail).view
    const hung = new Container({ children: [vessel, handle] })
    const still = new Container({ children: [...chain, ...flames, hung] })
    still.position.set(piece.homeX, piece.homeY - PINS)
    const crest = createPart(wave).view
    const pours = createPart(stream).view
    const view = new Container({ children: [still, pours, crest] })
    let level = 1
    return {
      view,
      trembling: [hung],
      step() {
        const isEmpty = piece.state === "pours"
        if (isEmpty) level = Math.max(0, level - 0.032)
        else if (piece.state !== "tips") level = Math.min(1, level + 0.007)
      },
      draw(run, alpha) {
        const time = run.step + alpha
        const turn = mix(piece.wasTurn, piece.turn, alpha)
        const sway = Math.sin(time / 57) * 0.008
        still.rotation = 0
        vessel.rotation = turn + sway
        // The crane heaves it up, so that it clears the floor.
        hung.y = -Math.abs(Math.sin(turn)) * 1.5 * CELL
        chain.forEach((part, i) => {
          part.visible = part.y < hung.y - HOOK + 26
          part.rotation = i % 2 ? 0.12 : -0.12
        })
        inside.y = TOP + 12 + (1 - level) * 44
        inside.visible = level > 0.05
        surface.scale.y = 1 + Math.sin(time / 19) * 0.08
        bubbles.forEach((part, i) => {
          const at = (time / (46 + i * 9) + i * 0.37) % 1
          part.y = -10 - at * 13
          part.scale.set(at < 0.86 ? 0.3 + at * 0.9 : (1 - at) * 7)
        })
        flames.forEach((part, i) => {
          const flicker = Math.sin(time / (6 + i) + i * 2)
          part.scale.set(
            0.9 + flicker * 0.07,
            0.9 + flicker * 0.16 - (i % 2) * 0.2,
          )
          part.skew.x = Math.sin(time / 11 + i * 1.7) * 0.12
        })
        // It thins out as the cauldron gets empty.
        pours.visible = Math.abs(turn) > 0.95 && level > 0.02
        const way = Math.sign(piece.vx) || 1
        pours.position.set(piece.homeX + way * 3.5 * CELL, piece.homeY - FALL)
        pours.scale.x = way * (0.3 + 0.7 * level)
        crest.visible = piece.state === "pours"
        if (!crest.visible) return
        const grown = Math.min(1, (piece.steps + alpha) / 9)
        crest.position.set(mix(piece.wasX, piece.x, alpha), piece.homeY)
        crest.scale.set(
          Math.sign(piece.vx) * grown,
          grown + Math.sin(time / 5) * 0.03,
        )
      },
    }
  },
})
