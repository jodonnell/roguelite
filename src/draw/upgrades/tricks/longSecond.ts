import type { Graphics } from "pixi.js"
import { mix, placeOf } from "@/src/draw/between"
import { LASTS, secondOf } from "@/src/sim/tricks/bought/longSecond"
import type { TrickView } from "./look"

/** Wider than any screen, wherever the hero is on it. */
const WIDE = 2600
const HIGH = 1600
const NIGHT = "#1c2c86"
const LIGHT = "#bff4ff"
/** The strokes of a dial, as many as on that of a clock. */
const STROKES = 12
const DIAL = 104

const tick = (
  on: Graphics,
  { x, y }: { x: number; y: number },
  turn: number,
  [from, to]: readonly [number, number],
) =>
  on
    .moveTo(x + Math.cos(turn) * from, y + Math.sin(turn) * from)
    .lineTo(x + Math.cos(turn) * to, y + Math.sin(turn) * to)

/**
 * It gets dark and blue around the hero, who alone keeps its colors. The strokes of a dial
 * go out one after the other, until all goes on.
 */
export const createLongSecond = (): TrickView => ({
  draw({ run, alpha, x, y, under, now }) {
    const { left } = secondOf(run)
    if (left === 0) return
    const old = LASTS - left + alpha
    const shown = Math.min(1, old / 5, left / 12)
    under
      .rect(x - WIDE, y - HIGH, WIDE * 2, HIGH * 2)
      .fill({ color: NIGHT, alpha: 0.42 * shown })
    // Everybody else hangs in it like a fly in amber, and is seen all the better.
    for (const foe of run.rooms[run.at].foes) {
      const at = placeOf(foe, alpha)
      const reach = Math.max(foe.width, foe.height) * 0.62
      const middle = { x: at.x, y: at.y - foe.height / 2 }
      for (const part of [1, 0.78]) {
        under
          .circle(middle.x, middle.y, reach * part)
          .fill({ color: LIGHT, alpha: 0.09 * shown })
      }
      under
        .circle(middle.x, middle.y, reach)
        .stroke({ color: LIGHT, width: 3, alpha: 0.6 * shown })
    }
    const middle = { x, y: y - run.hero.height / 2 }
    const grown = DIAL * mix(0.6, 1, Math.min(1, old / 7))
    const lit = (left / LASTS) * STROKES
    for (let i = 0; i < STROKES; i += 1) {
      const turn = -Math.PI / 2 - ((i + 1) / STROKES) * Math.PI * 2
      const isLit = i < lit
      const long = i % 3 === 2 ? 22 : 14
      tick(under, middle, turn, [grown, grown + long]).stroke({
        color: "#2b2433",
        width: isLit ? 10 : 6,
        cap: "round",
        alpha: shown,
      })
      if (!isLit) continue
      tick(under, middle, turn, [grown, grown + long]).stroke({
        color: i % 3 === 2 ? "#ffe08a" : LIGHT,
        width: 5,
        cap: "round",
        alpha: shown * (0.85 + 0.15 * Math.sin(now * 0.2)),
      })
    }
  },
})
