import { type Container, Graphics } from "pixi.js"
import { CRACK_STEPS } from "@/src/sim/foes/stenotaph"
import { foldOf } from "@/src/sim/record"
import type { Run } from "@/src/sim/state"
import { clamp01, mix, smooth } from "../between"

/** Where the pages of the window lie, from the fold, and how high they are. */
const WIDE = 351
const TOP = 400
const BOTTOM = 838
/** The page has gone over by then. The rest is for the dust. */
const TURNS = CRACK_STEPS * 0.72
const LINES = 11

/** Both pages, blank. */
export const drawPages = (g: Graphics, fold: number, alpha: number) => {
  for (const side of [-1, 1]) {
    const outer = fold + side * WIDE
    g.moveTo(fold, TOP + 26)
      .quadraticCurveTo(fold + side * 90, TOP - 12, outer, TOP + 8)
      .lineTo(outer, BOTTOM + 4)
      .quadraticCurveTo(fold + side * 90, BOTTOM - 14, fold, BOTTOM + 22)
      .fill({ color: side < 0 ? "#e3c78e" : "#ecd29c", alpha: alpha * 0.96 })
      .stroke({ color: "#170d30", width: 7, join: "round", alpha })
  }
}

/** The page that he turns, which goes right over the hall from one side to the other. */
export const createPages = (
  run: Run,
): Readonly<{
  view: Container
  draw: (run: Run, alpha: number) => void
}> => {
  const g = new Graphics()
  const fold = foldOf(run)
  return {
    view: g,
    draw(now, alpha) {
      g.clear()
      const foe = now.rooms[now.at].foes.find(
        ({ kind }) => kind === "stenotaph",
      )
      if (!foe || foe.attack !== "crack" || foe.mood !== "idle") return
      const part = smooth((foe.moodSteps + alpha) / TURNS)
      const fades = 1 - clamp01((foe.moodSteps + alpha - TURNS) / 14)
      if (fades === 0) return
      const across = Math.cos(part * Math.PI)
      const lift = Math.sin(part * Math.PI)
      // Its outer edge comes towards whoever looks at it, and so it gets larger.
      const edge = fold + across * WIDE
      const high = lift * 74
      const at = (x: number, y: number): [number, number] => {
        const bow = Math.sin(x * Math.PI) * lift * 34
        const top = mix(TOP, TOP - high, x)
        const bottom = mix(BOTTOM, BOTTOM + high * 0.7, x)
        return [
          mix(fold, edge, x) - bow * Math.sign(across || 1),
          mix(top, bottom, y),
        ]
      }
      const steps = Array.from({ length: 9 }, (_, i) => i / 8)
      const outline = [
        ...steps.flatMap((x) => at(x, 0)),
        ...steps.toReversed().flatMap((x) => at(x, 1)),
      ]
      g.poly(outline)
        .fill({
          color: across > 0 ? "#ffe9bd" : "#d8d4f4",
          alpha: 0.94 * fades,
        })
        .stroke({ color: "#170d30", width: 8, join: "round", alpha: fades })
      for (let i = 1; i <= LINES; i += 1) {
        const y = i / (LINES + 1)
        const long = 0.55 + 0.37 * Math.abs(Math.sin(i * 2.7))
        g.moveTo(...at(0.1, y))
        for (const x of steps.slice(1, -1)) if (x < long) g.lineTo(...at(x, y))
        g.stroke({
          color: "#3d4fc4",
          width: 6,
          alpha: 0.7 * fades,
          cap: "round",
        })
      }
    },
  }
}
