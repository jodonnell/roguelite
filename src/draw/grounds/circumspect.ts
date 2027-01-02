import {
  legsOf,
  placeOn,
  STRIKE_STEPS,
  SWING_STEPS,
} from "@/src/sim/foes/circumspectLegs"
import { clamp01, mix } from "../between"
import { INK } from "../look"
import type { Ground } from "./ground"

const LEAD = "#8fb4ff"
const SHINE = "#fff0c0"
/** So many pieces there are to its line, and so soon it is gone again. */
const PIECES = 30
const FADES = 20

/** The line that its pencil draws through the air. It hurts nobody, and is soon gone. */
export const circumspect = (): Ground => ({
  draw(foe, { paint, alpha }) {
    const { mood, moodSteps, span } = foe
    const isSwinging = mood === "strike"
    if (!span || (!isSwinging && mood !== "rest")) return
    const steps = moodSteps - 1 + alpha + (isSwinging ? 0 : STRIKE_STEPS)
    const left = 1 - clamp01((steps - SWING_STEPS) / FADES)
    if (left <= 0) return
    const swing = { ...foe, mood: "strike" } as const
    const end = Math.min(steps, SWING_STEPS)
    const points = Array.from({ length: PIECES + 1 }, (_, i) =>
      placeOn(swing, legsOf(swing, mix(0, end, (i / PIECES) ** 0.6)), 0.99),
    )
    for (const { color, wide } of [
      { color: INK, wide: 15 },
      { color: LEAD, wide: 9 },
      { color: SHINE, wide: 3.4 },
    ]) {
      for (let i = 0; i < PIECES; i += 1) {
        // It is thin where it began, and goes from there.
        const thick = clamp01((i + 1) / PIECES - (1 - left) * 0.9)
        if (thick <= 0) continue
        const [from, to] = [points[i], points[i + 1]]
        paint
          .moveTo(from.x, from.y)
          .lineTo(to.x, to.y)
          .stroke({ color, width: wide * thick * left, cap: "round" })
      }
    }
  },
})
