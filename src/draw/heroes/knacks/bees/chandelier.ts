import { Container, Graphics } from "pixi.js"
import { placeOf } from "@/src/draw/between"
import { along, line } from "@/src/draw/glass/brush"
import type { Glass } from "@/src/draw/glass/paintPart"
import { createPart } from "@/src/draw/glass/part"
import { INK } from "@/src/draw/look"
import { foeWith } from "@/src/sim/foes/foe"
import { CELL, isStoneAt } from "@/src/sim/grid"
import { HANG_STEPS } from "@/src/sim/heroes/knacks/bees/hang"
import type { Run } from "@/src/sim/state"

/** Half as wide as it was painted, and so many candles are on it. */
const HALF = 70
const CANDLES = [-64, 64]
/** Before it comes down by itself, its candles flicker. */
const FLICKERS = 80

const brass: Glass = [
  ...CANDLES.map((x) => ({
    points: [x - 7, -34, x + 7, -34, x + 8, -4, x - 8, -4],
    colors: ["#fff0c8"],
    isSharp: true,
    light: 1.2,
    outer: 4,
    painted: { deep: "#a8703c", high: "#fffbe0", round: 6 },
  })),
  {
    points: [
      -72, -12, -40, -4, 0, 0, 40, -4, 72, -12, 66, 6, 36, 15, 0, 19, -36, 15,
      -66, 6,
    ],
    colors: ["#e8a030"],
    light: 1.25,
    outer: 5,
    painted: {
      deep: "#8a3c2c",
      high: "#fff0a0",
      round: 9,
      strokes: along([-60, -2, 0, 9, 60, -2], 9, (x, y) =>
        line([x - 3, y - 4, x + 3, y + 5], 2, { strength: 0.5 }),
      ),
    },
  },
]

/** Its point is up, and its middle at 0, 0. */
const light: Glass = [
  {
    points: [0, -20, 7, -5, 5, 6, 0, 9, -5, 6, -7, -5],
    colors: ["#ffc83a"],
    light: 1.8,
    outer: 3,
    painted: { deep: "#ff9a2a", high: "#fffbd8", round: 5 },
  },
]

export const chandelierGlass: readonly Glass[] = [brass, light]

/** Waxed to the roof, with candles on: whoever hangs there is a lamp now. */
export const createChandelier = () => {
  const rope = new Graphics()
  const flames = CANDLES.map(() => createPart(light).view)
  const ring = new Container({ children: [createPart(brass).view, ...flames] })
  return {
    behind: rope,
    before: ring,
    draw(run: Run, time: number, part: number) {
      const { knack } = run.hero
      const hung = knack?.of === "beekeeper" ? knack.hung : null
      const foe = foeWith(run, hung?.foe)
      rope.clear()
      ring.visible = !!foe
      if (!foe || !hung) return
      const { grid } = run.rooms[run.at]
      const { x, y } = placeOf(foe, part)
      const top = y - foe.height
      let roof = top
      while (roof > 0 && !isStoneAt(grid, x, roof - 1)) roof -= CELL / 4
      const old = hung.steps
      const size = Math.max(0.75, (foe.width / 2 + 34) / HALF)
      const grown = Math.min(1, old / 9)
      // It sits in the ring as in a swing, and all of it is seen.
      const waist = y + 6
      // A string of wax, with a bead where each bee has let go.
      const paint = (width: number, color: string) => {
        for (const side of [-1, 1]) {
          rope.moveTo(x + side * HALF * size * 0.7, waist - 4)
          rope.lineTo(x, top - 26)
        }
        rope.moveTo(x, top - 24).lineTo(x, roof - 8)
        rope.stroke({ width, color, join: "round" })
        for (let bead = top - 26; bead > roof; bead -= 62) {
          rope.circle(x, bead, width * 0.95).fill({ color })
        }
      }
      paint(9, INK)
      paint(4.5, "#ffc84a")
      const sway = Math.sin(time * 0.07) * 0.035
      ring.position.set(x, waist)
      ring.scale.set(size * grown * (1 + 0.25 * Math.sin(grown * Math.PI)))
      ring.rotation = sway
      const left = HANG_STEPS - old
      flames.forEach((flame, i) => {
        const lick = 1 + 0.14 * Math.sin(time * 0.33 + i * 2)
        const isOut = left < FLICKERS && Math.sin(time * 0.55 + i * 1.7) > 0.1
        flame.position.set(CANDLES[i], -43)
        flame.scale.set(2 - lick, isOut ? 0.35 : lick)
      })
    },
  }
}
