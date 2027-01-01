import { stepRun } from "@/src/sim/run"
import { NO_INPUT } from "@/src/sim/input"
import { hasty, inHaste } from "./haste"
import type { Scene } from "./scenes"
import { gameOf } from "./stage"

/*
 * Hits that nobody saw coming, from `npm run far`: the same keys by any copy of the game,
 * so that the rules of before and of now can be laid side by side.
 */

/** Each fight, and the step at which it hit, or somebody wound up, by the rules of before. */
const HITS: Readonly<Record<string, readonly [fight: string, step: number]>> = {
  beams: ["3-haste-atticBeams-0-2-0", 207],
  climb: ["1-haste-crookedClimb-3-3-0", 1158],
  nib: ["2-haste-inkDrip-1-2-3", 248],
}
const BEFORE = 130
const AFTER = 50

const hitOf = (fight: string, step: number) => (): Scene => {
  const room = hasty.get(fight)
  if (!room) throw new Error(`There is no fight ${fight}`)
  const run = room.begin()
  const player = inHaste(room.seed)()
  return {
    game: gameOf(run),
    step() {
      run.hero.health = run.stats.health
      stepRun(run, { ...NO_INPUT, ...player.input() })
    },
    // One step is gone before these, as the room is painted.
    skips: step - BEFORE - 1,
    steps: BEFORE + AFTER,
  }
}

export const farFilms: Readonly<Record<string, () => Scene>> =
  Object.fromEntries(
    Object.entries(HITS).map(([name, [fight, step]]) => [
      `far-hit-${name}`,
      hitOf(fight, step),
    ]),
  )
