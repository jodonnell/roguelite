import { onward } from "@/src/sim/descent"
import type { Input } from "@/src/sim/input"
import { startRun, stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { readBack } from "@/src/sim/writeDown"
import { checksumOf } from "./checksum"
import { readTape, unpackStep } from "./pack"
import { fromPlain } from "./plain"
import type { Replay } from "./replay"

/** A run that is played again. */
export type Player = Readonly<{
  /** The run as it is now. In the next part of the castle it is another one. */
  readonly run: Run
  /** How many steps have been played. */
  readonly step: number
  /** The first step at which it was not as it had been, if there is one. */
  readonly strayed: number | null
  /** What is held in the next step, or null after the last one. */
  next: () => Readonly<{ held: Input; aim: -1 | 0 | 1 }> | null
  /**
   * Plays the next step. `onStep` looks at the run right after it, before it goes on into
   * the next part. Tells whether there was one.
   */
  play: (onStep?: (run: Run) => void) => boolean
}>

export const createPlayer = (replay: Replay): Player => {
  const { start, keys, sums, sumEvery, length, lastSum } = replay
  let run: Run =
    "options" in start
      ? startRun(fromPlain(start.options))
      : (readBack(start.run) as Run)
  const tape = readTape(replay.tape).map(([packed, count]) => ({
    count,
    ...unpackStep(keys, packed),
  }))
  const changes = new Map(replay.changes)
  let step = 0
  let strayed: number | null = null
  let at = 0
  let since = 0

  const check = () => {
    if (strayed !== null) return
    const isDue = step % sumEvery === 0
    const wanted = isDue ? sums[step / sumEvery - 1] : null
    const sum = isDue || step === length ? checksumOf(run) : null
    if (wanted && wanted !== sum) strayed = step
    if (step === length && lastSum !== sum) strayed = step
  }
  const next = () => {
    const now = tape[at]
    return now ? { held: now.held as Input, aim: now.aim } : null
  }

  return {
    get run() {
      return run
    },
    get step() {
      return step
    },
    get strayed() {
      return strayed
    },
    next,
    play(onStep) {
      const now = next()
      if (!now) return false
      const change = changes.get(step)
      if (change?.help) run.help = change.help
      if (change?.held) run.hero.held = change.held
      const { offer } = run.finds
      const { talk } = run.folk
      if (offer && change?.card !== undefined) offer.chosen = change.card
      if (talk && change?.answer !== undefined) talk.chosen = change.answer
      stepRun(run, now.held, now.aim)
      step += 1
      since += 1
      if (since >= tape[at].count) {
        at += 1
        since = 0
      }
      check()
      onStep?.(run)
      run = onward(run)
      return true
    },
  }
}
