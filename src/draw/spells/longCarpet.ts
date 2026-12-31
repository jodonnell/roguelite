import { Container, Graphics } from "pixi.js"
import { LYING_STEPS, STRIP } from "@/src/sim/spells/longCarpet"
import { along, line, ring, spot } from "../glass/brush"
import type { Glass, Shape } from "../glass/paintPart"
import { ellipse } from "../glass/shapes"
import { INK } from "../look"
import { glowing, popIn, type SpellLook } from "./look"

const PILE = ["#2f8fb8", "#48b4d8"]
const GOLD = "#ffcf5a"
const CREAM = "#fff0c8"
const WOVEN = { deep: "#1c3a80", high: "#c8f4ff", round: 5 }

/** One strip of it, seen a little from above. It lies with its upper edge at 0. */
const stripWith = (isOdd: boolean): Glass => [
  {
    points: [-31, -7, 31, -7, 31, 9, -31, 9],
    colors: [PILE[isOdd ? 1 : 0]],
    isSharp: true,
    light: 1.15,
    outer: 4,
    painted: {
      ...WOVEN,
      strokes: [
        line([-31, -3.5, 31, -3.5], 2.4, { paint: GOLD, width: [2.4] }),
        line([-31, 5.5, 31, 5.5], 2.4, { paint: GOLD, width: [2.4] }),
        spot([-15, 1, 0, -3, 15, 1, 0, 5], isOdd ? CREAM : GOLD, {
          soft: 0.4,
        }),
        spot([-6, 1, 0, -1, 6, 1, 0, 3], "#3a3aa0", { soft: 0.3 }),
      ],
    },
  },
]
const strips = [stripWith(false), stripWith(true)]

/** The roll, seen from its end: its middle is at 0, 0. */
const roll: Shape[] = [
  {
    points: ellipse(0, 0, 25, 25),
    colors: PILE,
    light: 1.2,
    outer: 4.5,
    cut: (x, y) => (x + y < 0 ? 0 : 1),
    painted: {
      ...WOVEN,
      round: 12,
      strokes: [
        line(
          Array.from({ length: 22 }, (_, i) => {
            const far = 3 + i * 0.9
            const turn = i * 0.62
            return [Math.cos(turn) * far, Math.sin(turn) * far]
          }).flat(),
          3.4,
          { width: [3.4] },
        ),
        ...along(ring(0, 0, 22), 10, (x, y) =>
          spot(ring(x, y, 1.9), GOLD, { soft: 0.3 }),
        ),
      ],
    },
  },
]
/** The end of it that hangs out, with its fringe. */
const emblem: Glass = [
  {
    points: [-12, 11, 38, 11, 42, 30, -12, 30],
    colors: PILE,
    isSharp: true,
    light: 1.15,
    outer: 4,
    cut: (x) => (x < 14 ? 0 : 1),
    painted: {
      ...WOVEN,
      strokes: [
        line([-10, 15, 40, 15], 2.4, { paint: GOLD, width: [2.4] }),
        line([-10, 26, 41, 26], 2.4, { paint: GOLD, width: [2.4] }),
        spot([12, 20.5, 23, 16.5, 34, 20.5, 23, 24.5], CREAM, { soft: 0.4 }),
      ],
    },
  },
  ...roll.map(({ points, cut, ...shape }) => ({
    ...shape,
    points: points.map((at, i) => at * 1.12 + (i % 2 ? 1 : -13)),
    ...(cut && {
      cut: (x: number, y: number) => cut(x + 13, y - 1),
    }),
  })),
]

const FRINGES = 7

export const longCarpet: SpellLook = {
  emblem,
  colors: [...PILE, GOLD],
  light: [0.5, 0.85, 1],
  pictures: [...strips, roll],
  behind: ["strip"],
  create({ look, count }) {
    if (look === "strip") {
      const inner = glowing(strips[count % 2], PILE[1], 12)
      return {
        view: inner,
        draw({ way, x, facing }, time, { run }) {
          inner.rotation = way
          const carpet = run.conjured.find(
            (one) => one.spell === "longCarpet" && one.look !== "strip",
          )
          // A wave runs along it when it is pulled at.
          const isPulled = carpet?.look === "pulled"
          const far = carpet ? Math.abs(x - carpet.x) / STRIP : 0
          const tug = isPulled ? carpet.age * 1.3 - far : -1
          const wave = tug > 0 && tug < 3 ? Math.sin((tug * Math.PI) / 3) : 0
          inner.pivot.y = wave * 13 + (1 - popIn(time, 6)) * 8
          inner.scale.x = facing
        },
      }
    }
    const ball = glowing(roll, PILE[1], 14)
    const fringe = new Graphics()
    const view = new Container({ children: [fringe, ball] })
    let shownAt = 0
    return {
      view,
      draw({ look: now, y, reach, facing, count: long }, time, { run }) {
        const isPulled = now === "pulled"
        // What is still rolled up is at its far end, or back at the hero.
        const part = Math.max(0, 1 - long / 14)
        const end = isPulled ? Math.max(0, reach) : long
        const last = run.conjured.findLast((one) => one.look === "strip")
        const ground = last && !isPulled ? last.y - y : 0
        const goal = isPulled ? 0 : facing * end * STRIP
        shownAt = isPulled ? 0 : shownAt + (goal - shownAt) * 0.6
        const big = isPulled
          ? 0.8 + 0.6 * Math.min(1, time / 20)
          : now === "lying"
            ? Math.max(0.01, part * (1 - time / LYING_STEPS))
            : 0.6 + 0.9 * part
        ball.scale.set(big)
        ball.position.set(shownAt, ground - 25 * big)
        ball.rotation = (isPulled ? -1 : 1) * facing * time * 0.5
        fringe.clear()
        const tail = facing * end * STRIP
        const low = last ? last.y - y : 0
        for (let i = 0; i < FRINGES; i += 1) {
          const down = low - 6 + (i * 14) / (FRINGES - 1)
          const lash = Math.sin(time * 0.8 + i) * (isPulled ? 7 : 2)
          fringe
            .moveTo(tail, down)
            .lineTo(tail + facing * 15, down + lash)
            .stroke({ color: INK, width: 5, cap: "round" })
            .moveTo(tail, down)
            .lineTo(tail + facing * 14, down + lash)
            .stroke({ color: i % 2 ? GOLD : CREAM, width: 2.6, cap: "round" })
        }
        fringe.visible = now !== "rolling"
      },
    }
  },
}
