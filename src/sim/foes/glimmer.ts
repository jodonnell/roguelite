import { rise } from "@/src/sim/candles/stubbornStub"
import { type FoeKind, setMood } from "./foe"

const IDLE_STEPS = 80
const WINDUP_STEPS = 80
const STRIKE_STEPS = 8
const REST_STEPS = 30

/**
 * What is left of a foe that doesn't want to lie down: a small light that swells,
 * until the foe gets up from it. Any blow puts it out. It harms nobody.
 */
export const glimmer: FoeKind = {
  name: "Glimmer",
  mark: "J",
  width: 58,
  height: 58,
  // Any blow puts it out, however many candles burn.
  health: 0.1,
  weight: 6,
  touch: 0,
  flies: true,
  helps: true,
  byCandle: true,
  isHarmless: () => true,
  gold: 1,
  act(foe, run) {
    foe.vx = 0
    foe.vy = 0
    switch (foe.mood) {
      case "idle":
        if (foe.moodSteps >= IDLE_STEPS) setMood(foe, "windup")
        break
      case "windup":
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike":
        if (foe.moodSteps === 1) rise(run, foe)
        // Without anybody to get up from it, it only flares.
        if (foe.moodSteps >= STRIKE_STEPS) setMood(foe, "rest")
        break
      case "rest":
        if (foe.moodSteps >= REST_STEPS) setMood(foe, "idle")
        break
    }
  },
}
