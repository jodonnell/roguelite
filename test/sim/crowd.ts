import { type FoeName, foes } from "@/src/sim/foes"
import type { FoeKind } from "@/src/sim/foes/foe"

/** How many foes these are, if all that come as one swarm count once. */
export const crowdOf = (kinds: readonly FoeName[]): number =>
  Math.ceil(
    kinds.reduce((sum, name) => {
      const { swarm = 1 }: FoeKind = foes[name]
      return sum + 1 / swarm
    }, 0),
  )
