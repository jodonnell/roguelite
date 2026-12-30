import { type Input, NO_INPUT } from "@/src/sim/input"
import { seedRandom } from "@/src/sim/random"
import { startRun, stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"
import { bellguard } from "@/src/sim/heroes/bellguard"
import type { GameEvent } from "@/src/sim/events"

type Options = Readonly<{ stats?: Partial<Stats>; seed?: number }>

export const newRun = ({ stats, seed = 1 }: Options = {}): Run =>
  startRun({
    random: seedRandom(seed),
    stats: { ...bellguard.stats, ...stats },
  })

const hold = (keys: Partial<Input>): Input => ({ ...NO_INPUT, ...keys })

type Until = (run: Run) => boolean

/** Plays on with these buttons held, and tells all that happened. */
export const play = (
  run: Run,
  keys: Partial<Input>,
  steps: number,
  until: Until = () => false,
): GameEvent[] => {
  const events: GameEvent[] = []
  for (let i = 0; i < steps && !until(run); i += 1) {
    stepRun(run, hold(keys))
    events.push(...run.events)
  }
  return events
}

/** Plays on until something is so, and fails if it never is. */
export const playUntil = (
  run: Run,
  until: Until,
  keys: Partial<Input> = {},
  steps = 1200,
): GameEvent[] => {
  const events = play(run, keys, steps, until)
  if (!until(run)) throw new Error("It never happened")
  return events
}
