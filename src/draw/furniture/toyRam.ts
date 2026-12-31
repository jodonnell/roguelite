import { Container, Graphics } from "pixi.js"
import { READY_AFTER, readyPart } from "@/src/sim/furniture/fight"
import {
  DRAWS_BACK,
  farthest,
  RAM_HALF as W,
  RAM_HIGH as H,
  SCRAPE_STEPS,
  wayOf,
} from "@/src/sim/furniture/toyRam"
import { walkTo } from "@/src/sim/slopes"
import { mix } from "../between"
import { fan, shards, strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { cutGlass } from "./cutGlass"
import { dimmed } from "./dimmed"
import type { FurnitureLook } from "./figure"
import { createHop, drawDanger, dullOf, lightOf } from "./ready"

const WOOL = ["#f4ead4", "#e6dac4", "#fff6e2", "#dccdb8"]
const WOOD = ["#8a6aa8", "#7a5a98", "#9a7ab8"]
/** Dark, as the faces of some sheep are. */
const FACE = ["#8a5a9a", "#7a4c8c", "#986aa8"]
const BLANKET = ["#3aa89c", "#2f968c", "#4ab8a8"]
const GOLD = ["#ffc64a", "#f0ac34", "#ffd878"]
const DARK = ["#2a1a3c"]
const WHEEL = 14
/** The shapes are so much smaller than it is. */
const SCALE = 1.36
const STRIP = 30

/** Its body, looking to the right. It stands on 0. */
const body = cutGlass((cut) => {
  cut(box(-46, -24, 84, 10), {
    colors: WOOD,
    light: 0.75,
    cut: strips(0, 28),
  })
  for (const x of [-32, -18, 10, 24]) {
    cut(limb([x, -46, x, -23], [6, 5]), { colors: FACE, light: 0.6, lead: 4 })
  }
  // Fleece, in puffs all around.
  cut(ellipse(-51, -62, 9, 9, 14), { colors: WOOL, light: 0.95 })
  cut(
    [
      -48, -50, -50, -66, -40, -80, -24, -84, -8, -90, 8, -84, 24, -86, 32, -70,
      28, -54, 14, -44, -2, -48, -18, -42, -34, -48,
    ],
    { colors: WOOL, light: 0.98, isSoft: true, lead: 6, cut: shards(21, 4) },
  )
  cut([-22, -87, 4, -90, 8, -62, -4, -58, -18, -61], {
    colors: BLANKET,
    light: 0.9,
    cut: strips(0, 13),
    lead: 4,
  })
})
/** Its head, turning about its neck at 0, 0. */
const head = cutGlass((cut) => {
  // A long nose, straight down from its brow.
  cut([-8, -20, 8, -25, 20, -14, 33, 8, 30, 20, 16, 21, 2, 10, -8, 0], {
    colors: FACE,
    light: 0.78,
    isSoft: true,
    cut: strips(0.9, 22),
    lead: 5,
  })
  cut(ellipse(13, -8, 7, 8, 14), { colors: ["#fff6e2"], light: 1, lead: 3 })
  cut(ellipse(15, -6, 3.4, 4.4, 10), { colors: DARK, light: 0.3, lead: 0 })
  cut(ellipse(28, 12, 2.4, 2.4, 8), { colors: DARK, light: 0.3, lead: 0 })
  // Its horn goes back, down and round, as far as its cheek.
  cut(
    limb(
      [
        2, -22, -10, -30, -24, -26, -31, -12, -28, 3, -17, 12, -5, 9, -1, -1,
        -8, -6,
      ],
      [8, 9, 9, 8.5, 8, 7, 6, 4.5, 2],
    ),
    {
      colors: GOLD,
      light: 1,
      isSoft: true,
      cut: fan(-14, -8, 13),
      lead: 5,
      inner: 3,
    },
  )
})
const key = cutGlass((cut) => {
  cut(limb([0, 0, -22, 0], [4, 4]), { colors: GOLD, light: 0.8, lead: 3.5 })
  for (const side of [-1, 1]) {
    cut(ellipse(-28, side * 11, 9, 11, 16), {
      colors: GOLD,
      light: 1,
      lead: 4,
    })
  }
})
const wheel = cutGlass((cut) => {
  cut(ellipse(0, 0, WHEEL, WHEEL, 22), {
    colors: WOOD,
    light: 0.85,
    cut: fan(0, 0, 4),
    lead: 5,
  })
  cut(ellipse(0, 0, 5, 5, 10), { colors: GOLD, light: 0.9, lead: 2 })
})

export const toyRam: FurnitureLook = dimmed({
  glasses: [body, head, key, wheel],
  create(piece, run) {
    const danger = new Graphics()
    const wheels = [-32, 24].map((x) => {
      const one = createPart(wheel).view
      one.position.set(x, -WHEEL)
      return one
    })
    const trunk = createPart(body).view
    const face = createPart(head).view
    const winder = createPart(key).view
    winder.position.set(-44, -76)
    const top = new Container({ children: [winder, trunk, face] })
    const figure = new Container({ children: [top, ...wheels] })
    const hop = createHop()
    let wound = 0
    let lowered = 0
    return {
      view: new Container({ children: [danger, figure] }),
      step() {
        hop.step(piece.state)
        const isLow = piece.state === "warns" || piece.state === "acts"
        lowered += ((isLow ? 1 : 0) - lowered) * 0.14
        if (piece.state === "spent") wound += 0.09
        if (piece.state === "acts") wound -= 0.7
      },
      draw(_, alpha) {
        const steps = piece.steps + alpha
        const way = wayOf(piece)
        const x = mix(piece.wasX, piece.x, alpha)
        const y = mix(piece.wasY, piece.y, alpha)
        const isWarning = piece.state === "warns"
        const isSpent = piece.state === "spent"
        const part = isWarning ? steps / SCRAPE_STEPS : 0
        const back = isWarning ? DRAWS_BACK * Math.min(1, part * 1.3) : 0
        const shake = isWarning ? Math.sin(steps * 1.8) * 3 * part : 0
        const rolled = ((x - back * way) * way) / (WHEEL * SCALE)
        figure.position.set(x - back * way + shake, y)
        const hopped = 1 + hop.at() * 0.12
        const dazed = isSpent && steps < READY_AFTER * 0.14
        const jolt = isSpent ? Math.exp(-steps * 0.14) : 0
        figure.scale.set(
          way * SCALE * (hopped - jolt * 0.22),
          SCALE * (hopped + jolt * 0.16),
        )
        figure.y -= hop.at() * 22
        // It throws its weight back, then forward.
        figure.rotation = way * (jolt * -0.3 - part * 0.06)
        const reel = dazed ? Math.sin(steps * 0.3) * 0.25 : 0
        face.position.set(28 + lowered * 5, -68 + lowered * 14)
        face.rotation = lowered * 0.75 + reel
        winder.scale.y = Math.cos(wound)
        for (const one of wheels) one.rotation = rolled
        figure.tint = dullOf(piece)
        danger.clear()
        if (!isWarning && piece.state !== "acts") return
        const { grid } = run.rooms[run.at]
        const far = farthest(piece, grid, way)
        const end = piece.homeX + way * (far + W)
        const from = x + way * W * 0.5
        const left = Math.min(from, end)
        const right = Math.max(from, end)
        const home = { x: piece.homeX, y: piece.homeY }
        // It lies along the ground, up a slope too.
        for (let at = left; at < right; at += STRIP) {
          const until = Math.min(right, at + STRIP)
          const floor = walkTo(grid, home, (at + until) / 2) ?? piece.homeY
          const strip = {
            left: at,
            right: until,
            top: floor - H,
            bottom: floor,
          }
          drawDanger(danger, strip, isWarning ? part : 1, steps)
        }
      },
      lights: () => lightOf(piece, piece.x, piece.y - 70, readyPart(piece) < 1),
    }
  },
})
