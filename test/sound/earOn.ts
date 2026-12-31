import type { Game } from "@/src/session/game"
import type { Input } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import { createListener, type Cue } from "@/src/sound/cues"
import { play } from "../sim/play"

/** Listens to a run by itself, from now on. */
export const earOn = (run: Run) => {
  const screen = { name: "run", run, isPaused: false }
  const game = { screen, legacy: { levels: {} } } as unknown as Game
  const listen = createListener(game)
  listen(game)
  const cues: Cue[] = []
  return {
    screen,
    /** All that was heard so far. */
    cues,
    listen: () => cues.push(...listen(game)),
    /** Plays on for so many steps, or until something is so. */
    hear(steps: number, until = () => false, keys: Partial<Input> = {}) {
      for (let i = 0; i < steps && !until(); i += 1) {
        play(run, keys, 1)
        cues.push(...listen(game))
      }
      return cues
    },
  }
}

type Of<Type extends Cue["type"]> = Extract<Cue, { type: Type }>
/** Only the cues of this type. */
export const only = <Type extends Cue["type"]>(
  cues: readonly Cue[],
  type: Type,
) => cues.filter((cue): cue is Of<Type> => cue.type === type)
