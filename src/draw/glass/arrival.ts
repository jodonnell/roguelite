import type { Run } from "@/src/sim/state"

/** So much around the door is seen at once. */
const FROM = 420
const TO = 2600
const STEPS = 20

/** The light that comes in with the hero, and runs through the room. */
export const createArrival = () => {
  let door = { x: 0, y: 0 }
  let age = STEPS
  return {
    step({ events }: Run) {
      age = Math.min(STEPS, age + 1)
      const entry = events.find(({ type }) => type === "room")
      if (!entry) return
      door = { x: entry.x, y: entry.y }
      age = 0
    },
    door: () => door,
    /** How much of its way it has gone. */
    part: () => age / STEPS,
    /** How far from the door it has come. */
    reach: () =>
      age === STEPS ? Infinity : FROM + (TO - FROM) * (age / STEPS) ** 1.5,
  }
}
