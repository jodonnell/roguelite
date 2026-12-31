import { Container, Graphics } from "pixi.js"
import {
  GONG_HIGH,
  GONG_RADIUS as R,
  SWELL_STEPS,
} from "@/src/sim/furniture/dinnerGong"
import { readyPart } from "@/src/sim/furniture/fight"
import { fan, strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { cutGlass } from "./cutGlass"
import { dimmed } from "./dimmed"
import type { FurnitureLook } from "./figure"
import { createHop, lightOf } from "./ready"

const WOOD = ["#6a4a8a", "#5c3f7c", "#7a589a"]
const GOLD = ["#ffc64a", "#f0ac34", "#ffd878", "#e89c2c"]
const LEAD = ["#4c4a70", "#42405f", "#56547c"]
const DARK = ["#2a1a3c"]
const CREAM = ["#fff0cc"]

/** The stand: two carved posts and a bar, with a knob at each end. 0, 0 is its foot. */
const stand = cutGlass((cut) => {
  const wide = R + 22
  for (const side of [-1, 1]) {
    cut(limb([side * (wide + 26), 0, side * wide, -22], [13, 10]), {
      colors: WOOD,
      light: 0.62,
    })
    cut(limb([side * wide, 0, side * wide, -GONG_HIGH - R - 14], [11, 9]), {
      colors: WOOD,
      light: 0.66,
      cut: strips(Math.PI / 2, 44),
      lead: 6,
    })
    cut(ellipse(side * wide, -GONG_HIGH - R - 26, 15, 15, 16), {
      colors: ["#e8a83a"],
      light: 0.8,
    })
  }
  cut(box(-wide - 8, -GONG_HIGH - R - 20, wide * 2 + 16, 14), {
    colors: WOOD,
    light: 0.72,
    cut: strips(0, 40),
    lead: 5,
  })
})

/** A butler's face on a disc. It hangs from 0, 0, its upper rim. */
const discOf = (metal: readonly string[], light: number, isAwake: boolean) =>
  cutGlass((cut) => {
    const y = R + 4
    cut(ellipse(0, y, R - 2, R - 2, 44), {
      colors: metal,
      light,
      cut: fan(0, y, 14, [R * 0.72]),
      lead: 7,
    })
    for (const side of [-1, 1]) {
      const x = side * 25
      if (isAwake) {
        cut(ellipse(x, y - 14, 13, 15, 16), { colors: CREAM, light: 1 })
        cut(ellipse(x + 2, y - 11, 6, 8, 12), {
          colors: DARK,
          light: 0.3,
          lead: 1,
        })
      } else {
        cut(limb([x - 14, y - 14, x, y - 7, x + 14, y - 14], [2, 4, 2]), {
          colors: DARK,
          light: 0.3,
          lead: 2,
        })
      }
      // His brows are up when he is awake, for all that he has to put up with.
      const up = isAwake ? 40 : 31
      cut(
        limb([x - 13, y - up + 5, x, y - up, x + 13, y - up + 5], [3, 5, 3]),
        {
          colors: DARK,
          light: 0.4,
          lead: 2,
        },
      )
      // Half of his whiskers.
      cut(
        limb(
          [0, y + 14, side * 20, y + 11, side * 36, y + 20, side * 46, y + 8],
          [7, 9, 6, 2],
        ),
        { colors: CREAM, light: isAwake ? 0.95 : 0.6, lead: 4, isSoft: true },
      )
    }
    cut(ellipse(0, y + 1, 8, 11, 14), { colors: metal, light: light + 0.1 })
  })
const awake = discOf(GOLD, 0.92, true)
const asleep = discOf(LEAD, 0.5, false)

/** The spoon that it is struck with, hung up beside it. Its end is at 0, 0. */
const spoon = cutGlass((cut) => {
  cut(limb([0, 0, 0, 58], [4, 5]), { colors: ["#c8d0dc"], light: 0.8, lead: 4 })
  cut(ellipse(0, 74, 13, 19, 20), { colors: ["#dce4ee"], light: 0.9, lead: 4 })
})

export const dinnerGong: FurnitureLook = dimmed({
  glasses: [stand, awake, asleep, spoon],
  create(piece) {
    const { homeX: x, homeY: y } = piece
    const frame = createPart(stand).view
    const [dull, bright] = [asleep, awake].map((one) => createPart(one).view)
    const ladle = createPart(spoon).view
    const filled = new Graphics()
    const rings = new Graphics()
    const disc = new Container({ children: [dull, bright, filled] })
    bright.mask = filled
    frame.position.set(x, y)
    ladle.position.set(x + R + 22, y - GONG_HIGH - R)
    disc.position.set(x, y - GONG_HIGH - R - 4)
    const hop = createHop()
    /** How far it swings, and how fast. */
    let turn = 0
    let speed = 0
    let hum = 0
    return {
      view: new Container({ children: [rings, frame, disc, ladle] }),
      told({ what }) {
        if (what === "warns") speed += 0.05
      },
      step() {
        if (piece.state === "spent" && piece.steps < 2) {
          hum = 1
          speed = 0.13
        }
        speed = (speed - turn * 0.03) * 0.975
        turn += speed
        hum *= 0.985
        hop.step(piece.state)
      },
      draw(_, alpha) {
        const steps = piece.steps + alpha
        const isWarning = piece.state === "warns"
        const part = isWarning ? steps / SWELL_STEPS : 0
        const shiver = isWarning ? part * 5 : hum * 7
        disc.position.x = x + Math.sin(steps * 2.4) * shiver
        disc.rotation = turn
        disc.scale.set(1 + hop.at() * 0.13 + part * 0.07)
        ladle.rotation = -turn * 1.6
        // The gold rises in it, and he wakes up when it is full.
        const full = readyPart(piece)
        const isUp = piece.state !== "spent"
        filled
          .clear()
          .rect(
            -R - 9,
            isUp ? -9 : 2 * R + 8 - full * 2 * R,
            2 * R + 18,
            2 * R + 26,
          )
          .fill(0xffffff)
        rings.clear()
        if (!isWarning) return
        // What it takes in it is about to let go: rings that close on it, all gold.
        for (let i = 0; i < 3; i += 1) {
          const near = 1 - ((part * 1.6 + i / 3) % 1)
          rings
            .circle(x, y - GONG_HIGH, R + 12 + near * 150)
            .stroke({ color: "#ffe08a", width: 7, alpha: (1 - near) * 0.75 })
        }
      },
      lights: () => lightOf(piece, x, y - GONG_HIGH, false),
    }
  },
})
