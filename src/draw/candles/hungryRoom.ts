import { Container } from "pixi.js"
import {
  JAW_HEIGHT,
  JAW_REACH,
  OPEN_STEPS,
  SHUT_STEPS,
} from "@/src/sim/candles/hungryRoom"
import type { Run } from "@/src/sim/state"
import { disc, eyes } from "../foes/pieces"
import type { Glass, Shape } from "../glass/paintPart"
import { createPart, preloadGlass } from "../glass/part"
import { DANGER } from "../danger/hot"
import { withHalo } from "../shots/shotView"

const TOOTH = 24
const GUM = 24
/** How long it takes from open to shut. */
const SNAPS_IN = 4

/** One half of the mouth. It lies open to the right, with the teeth up. */
const jaw: Glass = [
  ...[0, 1, 2, 3].map((i): Shape => ({
    points: [
      6 + i * TOOTH,
      -10,
      6 + (i + 0.5) * TOOTH,
      -10 - (i === 3 ? 40 : 30),
      6 + (i + 1) * TOOTH,
      -10,
    ],
    colors: ["#fff6dc", "#ffe8b8"],
    isSharp: true,
    light: 1.35,
    outer: 4,
    cut: (x) => (x < 6 + (i + 0.5) * TOOTH ? 0 : 1),
  })),
  {
    points: [
      0,
      -13,
      JAW_REACH,
      -15,
      JAW_REACH + 4,
      0,
      JAW_REACH - 6,
      GUM - 14,
      0,
      GUM - 12,
    ],
    colors: ["#7a5ad0", "#9a6af0", "#6a48c0"],
    light: 1.05,
    cut: (x) => Math.floor(x / 27),
  },
]

/** What looks out at both ends of it. */
const LOOK = { at: [[0, 0]], size: 13, white: "#ffe08a" } as const
const hungry = eyes(LOOK, "wide")
const pleased = eyes(LOOK, "shut")
const lid: Glass = [disc(0, 0, 18, 17, "#7a5ad0", { outer: 4 }), ...hungry]
const shutLid: Glass = [disc(0, 0, 18, 17, "#7a5ad0", { outer: 4 }), ...pleased]

/** The mouth of a room, which opens in its floor right under the hero. */
export const createJaws = () => {
  preloadGlass([jaw, lid, shutLid])
  const halves = [1, -1].map((side) => {
    const half = withHalo(jaw, DANGER)
    half.scale.x = side
    return half
  })
  const lids = [1, -1].map((side) => {
    const open = createPart(lid).view
    const shut = createPart(shutLid).view
    const both = new Container({ children: [open, shut] })
    return { view: both, open, shut, side }
  })
  const view = new Container({
    children: [...lids.map((one) => one.view), ...halves],
  })
  return {
    view,
    draw({ candles, freeze }: Run, alpha: number) {
      const open = candles.guest?.jaw
      view.visible = !!open
      if (!open) return
      const age = open.age + (freeze > 0 ? 0 : alpha)
      view.position.set(open.x, open.y)
      const isShut = age >= OPEN_STEPS - SNAPS_IN / 2
      const rising = Math.min(1, age / 16)
      const snap = Math.max(
        0,
        Math.min(1, (age - OPEN_STEPS + SNAPS_IN) / SNAPS_IN),
      )
      const gone = Math.max(0, (age - OPEN_STEPS - SHUT_STEPS + 8) / 8)
      // It gapes a little wider right before it shuts, and trembles.
      const gape =
        age > OPEN_STEPS - 14 && !isShut ? Math.sin(age * 1.7) * 0.03 : 0
      halves.forEach((half, i) => {
        const side = i === 0 ? 1 : -1
        half.rotation = -side * (snap * 1.38 + gape)
        half.y = (1 - rising) * 46 + gone * JAW_HEIGHT * 1.2
        half.alpha = 1 - gone
      })
      for (const { view: one, open: awake, shut, side } of lids) {
        one.position.set(
          side * (JAW_REACH - 4 - snap * 62),
          -24 * rising - 16 + (1 - rising) * 50 - snap * 26 + gone * 120,
        )
        one.alpha = 1 - gone
        awake.visible = !isShut
        shut.visible = isShut
      }
    },
  }
}
