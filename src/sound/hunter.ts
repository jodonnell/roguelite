import type { GameEvent } from "@/src/sim/events"
import { sightOf } from "@/src/sim/hunter/hunter"
import { nearingOf } from "@/src/sim/hunter/nearing"
import type { Run } from "@/src/sim/state"
import { coin, drone, vespergilt, wingbeat } from "./foes/vespergilt"
import { breath, jingle, thump } from "./materials"
import { later, softer, type Synth } from "./synth"

/*
 * What is heard of the hunter while it isn't there: two beats of great wings and a coin,
 * again and again, sooner and louder the nearer it is.
 */

type What = Extract<GameEvent, { type: "hunter" }>["what"]

/** How many steps go by from one time to the next, far away and next door. */
const APART = [190, 58] as const
/** It keeps quieter as long as it only follows. */
const PROWLING = { apart: 2.2, loud: 0.5 }

/** Tells in which steps it is heard, and how near it is then. */
export const createNearing = () => {
  let wait = 0
  return (run: Run): { near: number; door: number | null } | null => {
    const nearing = nearingOf(run)
    if (!nearing || nearing.rooms === 0 || run.ending || run.freeze > 0) {
      return null
    }
    wait -= 1
    if (wait > 0) return null
    const { near, door } = nearing
    const isHunting = run.hunter?.mood === "hunts"
    const [slow, quick] = APART
    // As its eyes close, its wings beat slower, and are harder to hear.
    const awake = isHunting ? 0.4 + 0.6 * sightOf(run) : 1
    const steps = slow + (quick - slow) * near * awake
    wait = Math.round(steps * (isHunting ? 1 : PROWLING.apart))
    return { near: near * awake * (isHunting ? 1 : PROWLING.loud), door }
  }
}

export const playNearing = (synth: Synth, near: number) => {
  const own = softer(synth, 0.25 + near * 0.75)
  wingbeat(own, 0.5)
  wingbeat(own, 0.36, 0.34)
  coin(own, 0.05, 0.66)
}

const SOUNDS: Readonly<Record<What, (synth: Synth) => void>> = {
  /** Somewhere it has made up its mind. */
  calls(synth) {
    drone(synth, { pitch: 73, to: 65, loud: 0.24, attack: 0.5, length: 1.1 })
    coin(synth, 0.16, 0.35, 1175)
    coin(synth, 0.12, 0.8, 988)
  },
  nears(synth) {
    wingbeat(synth, 0.4)
    drone(synth, { pitch: 82, loud: 0.12, attack: 0.3, length: 0.5 })
  },
  comes(synth) {
    drone(synth, { pitch: 73, to: 98, loud: 0.34, attack: 0.16, length: 0.9 })
    for (const after of [0, 0.16, 0.34]) wingbeat(synth, 0.55, after)
    coin(synth, 0.16, 0.55, 1175)
  },
  shies(synth) {
    breath(synth, { from: 1500, to: 600, length: 0.3, loud: 0.4 })
    for (const after of [0.05, 0.17, 0.28]) wingbeat(synth, 0.45, after)
  },
  /** Out of breath, and one wing beats after the other: nothing to be afraid of. */
  tires(synth) {
    breath(synth, { from: 900, to: 420, length: 0.42, loud: 0.34 })
    breath(later(synth, 0.62), { from: 820, to: 360, length: 0.46, loud: 0.28 })
    for (const after of [0.1, 0.24, 0.72, 0.86]) wingbeat(synth, 0.26, after)
    coin(synth, 0.1, 1.1, 784)
  },
  leaves(synth) {
    for (const after of [0, 0.2, 0.42])
      wingbeat(synth, 0.4 - after * 0.6, after)
  },
  /** It sighs, and drops a coin. That is how annoyed it is. */
  loses(synth) {
    breath(synth, { from: 800, to: 260, length: 0.8, loud: 0.26 })
    for (const after of [0.5, 0.68, 0.79, 0.86]) coin(synth, 0.1, after, 1318)
  },
  /** It has been paid. */
  feeds(synth) {
    breath(synth, { from: 1100, to: 420, length: 0.3, loud: 0.3 })
    coin(synth, 0.16, 0.12, 988)
    coin(synth, 0.16, 0.22, 1318)
  },
  /** One coin after the other falls into something deep, and it is shut. */
  takes(synth) {
    drone(synth, { pitch: 65, to: 49, loud: 0.3, attack: 0.3, length: 1.9 })
    const falls = [0.35, 0.47, 0.57, 0.66, 0.74, 0.81, 0.87, 0.93, 0.98, 1.03]
    falls.forEach((after, i) => coin(synth, 0.15, after, 1568 - i * 88))
    wingbeat(synth, 0.55, 1.3)
    coin(synth, 0.2, 1.62, 587)
  },
  /** Its seam gives way with a crack, and all of it rolls over the floor. */
  bursts(synth) {
    thump(synth, 92, 0.6, 0.16, 1)
    breath(synth, { from: 2400, to: 500, length: 0.26, loud: 0.5 })
    jingle(later(synth, 0.05), 16, 0.13, 0.05)
    for (const [i, after] of [0.42, 0.6, 0.74, 0.85, 0.94, 1.01].entries())
      coin(synth, 0.14 - i * 0.015, after, 1480 - i * 60)
  },
  /** It has one of them back. */
  picks: (synth) => coin(synth, 0.2, 0, 1175),
  beaten(synth) {
    vespergilt.fell?.(synth)
    jingle(later(synth, 0.5), 18, 0.1, 0.07)
  },
}

export const playHunter = (synth: Synth, what: What) => SOUNDS[what](synth)
