import type { GameEvent } from "@/src/sim/events"
import type { HeroName } from "@/src/sim/heroes"

/**
 * What each hero's knack says of itself when its key has done something, and not only
 * something has come of it.
 */
const USES: Readonly<Record<HeroName, readonly string[]>> = {
  angler: ["scoop", "bite"],
  beekeeper: ["whistle", "lift"],
  bellguard: ["duck"],
  doorward: ["set down", "leave"],
  foxglove: ["throw", "swap"],
  grandmother: ["throw", "tug", "call"],
  magpie: ["flit", "plucked", "threw"],
  miller: ["throw", "haul"],
  warhorse: ["rear", "fullTilt"],
}

export const isKnackUsed = (event: GameEvent): boolean =>
  event.type === "knack" && USES[event.hero].includes(event.what)

/** And what it says of itself when it does something else in place of a dash. */
const DASHES: Readonly<Partial<Record<HeroName, readonly string[]>>> = {
  angler: ["dive"],
  warhorse: ["shy", "wheel"],
}

export const isKnackDash = (event: GameEvent): boolean =>
  event.type === "knack" && !!DASHES[event.hero]?.includes(event.what)
