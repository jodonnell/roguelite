import { Container } from "pixi.js"
import { RISING_STEPS } from "@/src/sim/candles/lastWord"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { placeOf } from "../between"
import { disc } from "../foes/pieces"
import type { Glass } from "../glass/paintPart"
import { createCrowd } from "../things/crowd"

const COUNT = 9
/** They are lit one after the other, and then they fly together. */
const EACH = 7

const stub = (isAlight: boolean): Glass => [
  {
    points: [-10, 22, -10, -8, 10, -8, 10, 22],
    colors: ["#fff3dc", "#ffe2b8"],
    isSharp: true,
    light: 1.1,
    outer: 4,
    cut: (_, y) => (y < 8 ? 0 : 1),
  },
  isAlight
    ? {
        points: [0, -10, -10, -20, -5, -34, 0, -46, 6, -32, 10, -20],
        colors: ["#ffd45e", "#fff6c8"],
        cut: (_, y) => (y < -30 ? 0 : 1),
        light: 1.9,
        outer: 3,
      }
    : disc(0, -12, 2, 5, "#3a2c50", { outer: 1 }),
]
const dark = stub(false)
const bright = stub(true)

/** An arch of candles over a lord that isn't done yet. */
export const createWake = () => {
  const crowd = createCrowd([dark, bright])
  return {
    view: new Container({ children: [crowd.view] }),
    draw(run: Run, alpha: number) {
      const { lastWord } = run.candles
      const lord = run.rooms[run.at].foes.find(
        ({ kind }) => kindOf(kind).isBoss,
      )
      if (lastWord !== null && lastWord < RISING_STEPS && lord) {
        const { x, y } = placeOf(lord, alpha)
        const middle = y - 40
        const left = RISING_STEPS - lastWord
        const far = Math.max(lord.width * 0.5 + 60, lord.height + 60)
        const closing = Math.min(1, left / 12)
        for (let i = 0; i < COUNT; i += 1) {
          // From the floor on its one side to the floor on the other.
          const way = -Math.PI * (1 - i / (COUNT - 1))
          const isAlight = lastWord > 14 + i * EACH
          crowd.put(isAlight ? bright : dark, {
            x: x + Math.cos(way) * far * closing,
            y:
              middle +
              Math.sin(way) * far * closing +
              Math.sin(lastWord / 9 + i) * 5,
            alpha: Math.min(1, lastWord / 14),
          })
        }
      }
      crowd.finish()
    },
  }
}
