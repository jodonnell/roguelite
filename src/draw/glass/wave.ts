import { smoothFrom } from "@/src/draw/between"

/*
 * The moment in which a won room lights up: the dusk of the fight holds its breath, and
 * then a wave of light runs out from the window and takes it away. What the wave has
 * passed has all of its color, and the light that is at home in this part of the castle.
 */

/** So fast it runs at first, in pixels for each step, and how it gets faster. */
const SPEED = 13
const FASTER = 0.13
/** By then it is through the largest room. */
const STEPS = 200
/** Its edge is brightest at the window, and gone after so many steps. */
const FADES = 160
/** Before it comes, the room gets darker by so much. */
const DIP = 0.3
const DIP_STEPS = 14
/** Before it runs, it is as far from any place as this. */
const FAR = 1e5

export const createWave = () => {
  let from = { x: 0, y: 0 }
  let age = 0
  let state: "fight" | "held" | "runs" | "won" = "fight"
  let held = 0
  let size = 1
  return {
    /** The hero comes into a room. */
    begin(isWon: boolean) {
      state = isWon ? "won" : "fight"
      held = 0
    },
    /** The last foe has fallen, and the light is on its way to the window. */
    hold() {
      state = "held"
      held = 0
    },
    /** `strength` is how bright its edge is, 1 at most. */
    start(x: number, y: number, strength: number) {
      from = { x, y }
      age = 0
      size = strength
      state = "runs"
    },
    step() {
      if (state === "held") held += 1
      if (state !== "runs") return
      age += 1
      if (age >= STEPS) state = "won"
    },
    /** Whether the dusk of the fight has to stay where the wave has not been. */
    keepsDusk: () => state === "held" || state === "runs",
    /** What is left of the light of the room while it waits. */
    dip: () => {
      if (state === "held") return 1 - DIP * smoothFrom(0, DIP_STEPS, held)
      if (state === "runs") return 1 - DIP * (1 - smoothFrom(0, DIP_STEPS, age))
      return 1
    },
    /** Whether its light is where it stays. */
    isOver: () => state === "won",
    /** Where it began, how far it has come, and how bright its edge is. */
    at: (): [x: number, y: number, far: number, edge: number] => {
      if (state !== "runs") return [0, 0, -FAR, 0]
      const far = age * SPEED + age * age * FASTER
      return [from.x, from.y, far, size * (1 - smoothFrom(0, FADES, age))]
    },
  }
}
