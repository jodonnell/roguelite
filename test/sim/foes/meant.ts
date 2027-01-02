import type { FoeName } from "@/src/sim/foes"
import { kindOf } from "@/src/sim/stepFoes"

/** How many foes were meant, where each swarm is one. */
export const meant = (foes: readonly Readonly<{ kind: FoeName }>[]) =>
  foes.reduce((sum, { kind }) => sum + 1 / (kindOf(kind).swarm ?? 1), 0)
