import type { Direction } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"

/** Hits a foe with something else than the weapon, so that nothing stands still. */
export const hurtLightly = (
  run: Run,
  foe: Foe,
  damage: number,
  direction: Direction,
) => {
  const { freeze } = run
  hurtFoe(run, foe, damage, direction)
  if (foe.health > 0) run.freeze = freeze
}
