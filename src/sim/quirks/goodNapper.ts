import type { Quirk } from "./quirk"

/** Someone who falls asleep on its feet. */
export type Nap = {
  isAsleep: boolean
  /** For how many steps it has stood there. */
  stillSteps: number
  /** What it has slept back in each room: there is no more after a while. */
  slept: Record<number, number>
}

const DOZES_AFTER = 110
const PER_STEP = 0.12
/** The part of its health that it sleeps back in one room at most. */
const PER_ROOM = 0.25
/** It takes a moment to come to. */
const WAKING_STEPS = 16

export const goodNapper: Quirk = {
  name: "Gifted Napper",
  blurb:
    "Stand still for 2 seconds: nap and heal. Up to a quarter of your health in each room. Slow to wake up.",
  step({ odd, hero, stats, at, events }) {
    odd.nap ??= { isAsleep: false, stillSteps: 0, slept: {} }
    const { nap } = odd
    const isStill =
      !odd.isTold && hero.isGrounded && hero.move === "free" && !hero.vx
    if (!isStill) {
      if (nap.isAsleep) {
        if (hero.move !== "hurt") odd.busySteps = WAKING_STEPS
        events.push({ type: "wake", x: hero.x, y: hero.y })
      }
      nap.isAsleep = false
      nap.stillSteps = 0
      return
    }
    nap.stillSteps += 1
    if (nap.stillSteps === DOZES_AFTER) {
      nap.isAsleep = true
      events.push({ type: "doze", x: hero.x, y: hero.y })
    }
    const slept = nap.slept[at] ?? 0
    if (!nap.isAsleep || slept >= stats.health * PER_ROOM) return
    const health = Math.min(PER_STEP, stats.health - hero.health)
    hero.health += health
    nap.slept[at] = slept + health
  },
}
