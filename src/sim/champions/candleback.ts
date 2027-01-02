import type { Foe, Part } from "@/src/sim/foes/foe"
import { candleback as beetle } from "@/src/sim/foes/candleback"
import { launch } from "@/src/sim/shots"
import { type Champion, TRICK } from "./champion"

export const EMBERS = 5
export const EMBER_EVERY = 9
/** Its cake rises in three breaths, which one can count. */
export const BREATHES_FOR = 60
export const IN_THE_DARK = 110
/** The foremost of its candles, and how far apart they stand. */
const CANDLE = 40
const CANDLES_APART = 29
/** As much of its own height its cake rises over it, and can be hit there. */
const RISES = 0.75
/** So far it draws back, and puts out its head. */
const REACHES = 46

const risen = ({ x, y, width, height }: Foe): Part => ({
  box: {
    left: x - width / 2 - REACHES,
    right: x + width / 2 + REACHES,
    top: y - height * (1 + RISES),
    bottom: y,
  },
  hurts: false,
})
/** It is down again so soon after that. */
const SINKS_STEPS = 24
const isRisen = ({ mood, moodSteps, attack }: Foe) =>
  attack === TRICK &&
  (mood === "windup" ||
    mood === "strike" ||
    (mood === "rest" && moodSteps < SINKS_STEPS))
/** They all go as high, and the farther one goes, the longer it flies. */
const FLIGHT_STEPS = 80
const LONGER = 6
const HIGH = 200
/** Where the first comes down, and how far apart they are. */
const FROM = 220
const APART = 160

/**
 * It blows out its own candles. The sparks come down before it in a row, from near
 * to far: go in under them, or cut one. In the dark it is tired for long.
 */
export const candleback: Champion = {
  name: "Many Returns",
  greeting: "It is my birthday. Again.",
  size: 1.25,
  crown: 30,
  health: 7.5,
  gold: 45,
  traits: {
    parts: (foe) => [
      ...(beetle.parts?.(foe) ?? []),
      ...(isRisen(foe) ? [risen(foe)] : []),
    ],
  },
  trick: {
    windupSteps: BREATHES_FOR,
    restSteps: IN_THE_DARK,
    strike(foe, run) {
      foe.vx = 0
      const i = (foe.moodSteps - 1) / EMBER_EVERY
      if (Number.isInteger(i) && i < EMBERS) {
        const steps = FLIGHT_STEPS + i * LONGER
        const gravity = (8 * HIGH) / steps ** 2
        const candle = CANDLE - i * CANDLES_APART
        launch(run, {
          look: "ember",
          size: 32,
          damage: 11,
          gravity,
          x: foe.x + foe.facing * candle,
          y: foe.y - foe.height,
          vx: (foe.facing * (FROM + i * APART - candle)) / steps,
          vy: foe.height / steps - (gravity * steps) / 2,
        })
      }
      return i < EMBERS ? "on" : "done"
    },
  },
}
