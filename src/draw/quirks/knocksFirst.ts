import { CELL } from "@/src/sim/grid"
import { Container } from "pixi.js"
import type { Foe } from "@/src/sim/foes/foe"
import { kindOf } from "@/src/sim/stepFoes"
import { placeOf } from "../between"
import { disc } from "../foes/pieces"
import type { Glass } from "../glass/paintPart"
import { createPart, preloadGlass } from "../glass/part"
import type { QuirkLook } from "./look"

/** It stands on its dot. */
const question: Glass = [
  {
    points: [
      -15, -40, -12, -55, 0, -62, 13, -56, 17, -43, 11, -32, 5, -26, 5, -18, -5,
      -18, -5, -30, 2, -37, 6, -44, 0, -51, -5, -47, -6, -39,
    ],
    colors: ["#9fd8ff", "#c4e8ff"],
    light: 1.4,
    outer: 4.5,
    cut: (_, y) => (y < -42 ? 0 : 1),
  },
  disc(0, -6, 6.5, 6.5, "#9fd8ff", { light: 1.4, outer: 4.5 }),
]
/** A blow stuns for less than this. */
const WONDERS_FROM = 17
const KNOCK_STEPS = 14

export const knocksFirst: QuirkLook = ({ shout, ring }) => {
  preloadGlass([question])
  const before = new Container()
  const signs = new Map<Foe, Container>()
  let knocks: { x: number; y: number; in: number }[] = []

  return {
    before,
    step({ events, hero, freeze, rooms, at }) {
      if (events.some(({ type }) => type === "politeKnock")) {
        // On the door behind it, wherever that is.
        const wide = rooms[at].grid[0].length * CELL
        const x = Math.max(80, Math.min(wide - 220, hero.x - hero.facing * 40))
        knocks = [0, 1].map((i) => ({
          x: x + i * 130,
          y: Math.max(110, hero.y - 120) - i * 14,
          in: 1 + i * KNOCK_STEPS,
        }))
      }
      if (freeze > 0) return
      for (const knock of knocks) {
        knock.in -= 1
        if (knock.in > 0) continue
        ring(knock, 66, ["#ffe2a0", "#fff8e4"])
        shout(
          "knock",
          {
            x: knock.x,
            y: knock.y - 34,
          },
          { size: 36, rises: 2 },
        )
      }
      knocks = knocks.filter((knock) => knock.in > 0)
    },
    draw({ rooms, at }, alpha, _, time) {
      const { foes } = rooms[at]
      const isWondering = (foe: Foe) => foe.stunSteps >= WONDERS_FROM
      for (const [foe, sign] of signs) {
        if (foes.includes(foe) && isWondering(foe)) continue
        sign.destroy({ children: true })
        signs.delete(foe)
      }
      for (const foe of foes) {
        if (!isWondering(foe)) continue
        let sign = signs.get(foe)
        if (!sign) {
          sign = before.addChild(
            new Container({ children: [createPart(question).view] }),
          )
          sign.scale.set(0)
          signs.set(foe, sign)
        }
        const { x, y } = placeOf(foe, alpha)
        const over = y - kindOf(foe.kind).height - 26
        sign.position.set(
          x,
          Math.max(74, over) + Math.sin(time * 0.08 + foe.id) * 4,
        )
        sign.rotation = Math.sin(time * 0.06 + foe.id * 2) * 0.16
        const big = Math.min(
          0.95,
          sign.scale.x + 0.07,
          (foe.stunSteps - WONDERS_FROM) / 9,
        )
        sign.scale.set(Math.max(0.01, big))
      }
    },
  }
}
