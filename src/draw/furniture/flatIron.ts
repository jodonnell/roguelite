import { Container, Graphics } from "pixi.js"
import { readyPart } from "@/src/sim/furniture/fight"
import {
  CREAK_STEPS,
  hookOf,
  IRON_HALF as W,
  IRON_HIGH as H,
  TASSEL_HIGH,
} from "@/src/sim/furniture/flatIron"
import { mix } from "../between"
import { fan, strips } from "../glass/cuts"
import { createPart } from "../glass/part"
import { box, ellipse, limb } from "../glass/shapes"
import { INK } from "../look"
import { cutGlass } from "./cutGlass"
import type { FurnitureLook } from "./figure"
import { drawCrumbs, drawShadow } from "../danger/tells"
import { createHop, dullOf, lightOf } from "./ready"

const IRON = ["#4a6aa8", "#3e5c98", "#587ab8", "#466498"]
const STEEL = ["#c8d4e6", "#b0c0d8", "#dce6f2"]
const WOOD = ["#c07a4a", "#a8683c", "#d08c58"]
const BRASS = ["#ffc64a", "#f0ac34", "#ffd878"]

/** An iron, seen from its side. Its sole lies on 0. */
const iron = cutGlass((cut) => {
  // The handle, and what holds it.
  cut(limb([-W * 0.52, -58, -W * 0.46, -H + 22], [8, 8]), {
    colors: STEEL,
    light: 0.7,
  })
  cut(limb([W * 0.3, -58, W * 0.24, -H + 22], [8, 8]), {
    colors: STEEL,
    light: 0.7,
  })
  cut(
    limb(
      [-W * 0.66, -H + 18, -W * 0.1, -H + 10, W * 0.44, -H + 18],
      [11, 14, 11],
    ),
    { colors: WOOD, light: 0.82, cut: strips(0, 34), lead: 6, isSoft: true },
  )
  cut(
    [
      -W + 4,
      -14,
      -W + 14,
      -58,
      -W * 0.5,
      -66,
      W * 0.3,
      -62,
      W * 0.7,
      -42,
      W - 6,
      -14,
    ],
    { colors: IRON, light: 0.72, cut: strips(0.5, 46), lead: 7 },
  )
  cut(box(-W, -16, W * 2, 16), {
    colors: STEEL,
    light: 0.95,
    cut: strips(0, 42),
    lead: 6,
  })
  // A badge of brass, as smiths like them.
  cut(ellipse(-W * 0.3, -39, 15, 15, 20), {
    colors: BRASS,
    light: 0.95,
    cut: fan(-W * 0.3, -39, 6),
    lead: 4,
  })
})
/** What is pulled. It hangs from 0, 0. */
const tassel = cutGlass((cut) => {
  cut(ellipse(0, 6, 10, 10, 14), { colors: BRASS, light: 1, lead: 4 })
  cut([-9, 14, 9, 14, 17, 52, 6, 47, 0, 54, -6, 47, -17, 52], {
    colors: BRASS,
    light: 0.95,
    cut: strips(0, 8),
    inner: 2,
    lead: 5,
  })
})
const wheel = cutGlass((cut) => {
  cut(ellipse(0, 0, 25, 25, 24), {
    colors: WOOD,
    light: 0.6,
    cut: fan(0, 0, 7),
  })
  cut(ellipse(0, 0, 8, 8, 12), { colors: BRASS, light: 0.8, lead: 4 })
})

export const flatIron: FurnitureLook = {
  glasses: [iron, tassel, wheel],
  create(piece, run) {
    const { homeX: x, homeY } = piece
    const hook = hookOf(piece, run.rooms[run.at].grid)
    const shadow = new Graphics()
    const rope = new Graphics()
    const body = createPart(iron).view
    const pull = createPart(tassel).view
    const roll = createPart(wheel).view
    roll.position.set(x, hook + 20)
    const hop = createHop()
    let sway = 0
    let speed = 0
    return {
      view: new Container({ children: [shadow, rope, roll, body, pull] }),
      told({ what }) {
        if (what === "warns") speed = 0.05
      },
      step() {
        speed = (speed - sway * 0.02) * 0.97
        sway += speed
        hop.step(piece.state)
      },
      draw(_, alpha) {
        const steps = piece.steps + alpha
        const y = mix(piece.wasY, piece.y, alpha)
        const isWarning = piece.state === "warns"
        const part = isWarning ? steps / CREAK_STEPS : 0
        const strain = Math.sin(steps * 1.7) * part
        const isLying = piece.state === "spent" && piece.steps < 24
        body.position.set(x + strain * 8, y)
        body.rotation = strain * 0.06
        // It is squashed as it lands, and jumps back into its shape.
        const squash = isLying
          ? Math.cos(steps * 0.55) * Math.exp(-steps * 0.16) * 0.2
          : 0
        const hopped = 1 + hop.at() * 0.08
        body.scale.set(hopped + squash, hopped - squash)
        body.tint = dullOf(piece)
        roll.rotation = y / 25
        const isSlack = piece.state === "acts"
        rope.clear()
        for (const [width, color] of [
          [12, INK],
          [5, "#d8b070"],
        ] as const) {
          const top = isSlack ? Math.max(hook + 24, y - H - 90) : hook + 24
          rope
            .moveTo(x - 7, top)
            .lineTo(x + strain * 5 - 7, y - H + 14)
            .stroke({ color, width })
        }
        // The cord comes down again as the iron is ready.
        const down = piece.state === "" || isWarning ? 1 : 0
        const isThere = down > 0
        pull.visible = isThere
        if (isThere) {
          const end = homeY - TASSEL_HIGH - 52 + (isWarning ? 14 : 0)
          const aside = Math.sin(sway) * (end - y)
          pull.position.set(x + aside, end)
          pull.rotation = -sway
          pull.scale.set(1 + hop.at() * 0.3)
          for (const [width, color] of [
            [9, INK],
            [4, "#ffd878"],
          ] as const) {
            rope
              .moveTo(x, y)
              .lineTo(x + aside, end)
              .stroke({ color, width })
          }
        }
        shadow.clear()
        if (!isWarning && !isSlack) return
        drawShadow(
          shadow,
          { left: x - W, right: x + W, bottom: homeY },
          isWarning ? Math.sqrt(part) : 1,
        )
        if (isWarning)
          drawCrumbs(
            shadow,
            { left: x - W, right: x + W, top: y, bottom: homeY },
            part,
            steps,
            ["#d8b070", "#8a7ab8"],
          )
      },
      lights: () =>
        readyPart(piece) === 1
          ? lightOf(piece, x, homeY - TASSEL_HIGH - 30, false)
          : lightOf(piece, x, homeY - 60, true),
    }
  },
}
