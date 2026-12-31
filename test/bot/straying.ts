import { draw, type Keeper } from "@/src/sim/random"
import type { Run } from "@/src/sim/state"
import type { Ways } from "./ways"

/*
 * What somebody does who gets no nearer to where they want to go: they stray to
 * some other place in the room and try again from there, and after a few times they
 * want something else. Furniture moves, so a way that was there may be gone.
 */

/** After so long without getting nearer it strays, for so long. */
const TRIES_FOR = 4 * 60
const STRAYS_FOR = 2 * 60
/** With foes about it takes some waiting. */
const FIGHTS_FOR = 9 * 60
/** It has to get this much nearer, in steps, or it was only a hop. */
const NEARER = 15
/** Whoever is so near is there, and only has to hit it. */
const THERE = 40
/** So often it strays for the same thing. */
const TIMES = 3

export type Aim = "foes" | "gift" | "loot" | "props" | "door"

export type Straying = Readonly<{
  /** Whether it doesn't try for this any more, in this room. */
  hasLeft: (aim: Aim) => boolean
  /**
   * Is told each time what it wants and how far that still is. Gives where to stray
   * to, by how many steps that is from each spot, or null if all goes well.
   */
  look: (aim: Aim, far: number, ways: Ways) => Float64Array | null
  comeIn: () => void
  /** How often it has strayed for this. */
  timesFor: (aim: Aim) => number
}>

export const createStraying = (run: Run, keeper: Keeper): Straying => {
  let left = new Set<Aim>()
  let times = new Map<Aim, number>()
  let nearest = { aim: "door" as Aim, far: Infinity, step: 0 }
  let stray: { steps: Float64Array; until: number } | null = null

  return {
    hasLeft: (aim) => left.has(aim),
    timesFor: (aim) => times.get(aim) ?? 0,
    comeIn() {
      left = new Set()
      times = new Map()
      nearest = { aim: "door", far: Infinity, step: run.step }
      stray = null
    },
    look(aim, far, ways) {
      if (stray && run.step < stray.until) return stray.steps
      if (stray || aim !== nearest.aim || far < nearest.far - NEARER) {
        stray = null
        nearest = { aim, far, step: run.step }
        return null
      }
      if (aim === "foes" && far < THERE) nearest.step = run.step
      const isLong = aim === "foes" ? FIGHTS_FOR : TRIES_FOR
      if (run.step - nearest.step < isLong) return null
      const count = (times.get(aim) ?? 0) + 1
      times.set(aim, count)
      if (count >= TIMES) left.add(aim)
      const steps = ways.stepsTo(
        new Map([[draw(keeper, ways.spots.length), 0]]),
      )
      stray = { steps, until: run.step + STRAYS_FOR }
      return steps
    },
  }
}
