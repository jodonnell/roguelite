import type { GameEvent } from "@/src/sim/events"
import type { HeroName } from "@/src/sim/heroes"

/**
 * What each hero's knack says of itself when its key has done something, and not only
 * something has come of it.
 */
const USES: Readonly<Record<HeroName, readonly string[]>> = {
  bellguard: ["duck"],
  foxglove: ["throw", "swap"],
  grandmother: ["throw", "tug", "call"],
  magpie: ["flit", "plucked", "threw"],
  miller: ["throw", "haul"],
}

export const isKnackUsed = (event: GameEvent): boolean =>
  event.type === "knack" && USES[event.hero].includes(event.what)
