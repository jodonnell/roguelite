import { type Input, NO_INPUT } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { clone } from "@/test/bot/clone"

/** What a hero can do with nothing but its legs. */
const WAYS: readonly Partial<Input>[] = [
  {},
  { left: true },
  { right: true },
  { jump: true },
  { jump: true, left: true },
  { jump: true, right: true },
]
/** It keeps to one of them for so long, and looks so far ahead. */
const KEEPS_STEPS = 6
const JUMP_STEPS = 16
const LOOKS_AHEAD = 50

/** For how many steps it stays unhurt if it does this, and then nothing. */
const lastsFor = (run: Run, way: Partial<Input>, ahead: number): number => {
  const next = clone(run)
  const { health } = next.hero
  for (let i = 0; i < ahead; i += 1) {
    const held = i < JUMP_STEPS ? way : { ...way, jump: false }
    stepRun(next, { ...NO_INPUT, ...held })
    if (next.hero.health < health) return i
  }
  return ahead
}

/**
 * Plays on with a hero that does its best to get out of the way, and never hits
 * back. Tells whether it stayed unhurt: if not, there may be no answer to it.
 */
export const dodges = (
  run: Run,
  isOver: (run: Run) => boolean,
  steps = 900,
): boolean => {
  const { health } = run.hero
  // What slower foes do takes longer to come.
  const ahead = LOOKS_AHEAD / run.help.pace
  let way: Partial<Input> = {}
  for (let i = 0; i < steps && !isOver(run); i += 1) {
    if (i % KEEPS_STEPS === 0) {
      let best = -1
      for (const one of WAYS) {
        const lasts = lastsFor(run, one, ahead)
        if (lasts > best) [best, way] = [lasts, one]
        // Nothing is better than that.
        if (best >= ahead) break
      }
    }
    stepRun(run, { ...NO_INPUT, ...way })
  }
  if (!isOver(run)) throw new Error("It never came to an end")
  return run.hero.health === health
}
