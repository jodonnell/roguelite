import { foes } from "@/src/sim/foes"
import type { FoeKind } from "@/src/sim/foes/foe"

/*
 * Hardly any foe has a guard that one can simply stand before. Tests of what a guard
 * does import this: in them, the buttress is small, and bears each blow on its brow.
 */

const brow: Partial<FoeKind> = {
  width: 92,
  height: 84,
  weight: 2.4,
  guards: ({ mood, facing }, _, direction) =>
    mood !== "rest" && direction !== facing,
}
Object.assign(foes.buttress, brow)
