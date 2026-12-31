import type { GameEvent } from "@/src/sim/events"
import type { HeroName } from "@/src/sim/heroes"

/** What a hero's knack says of itself when it does something in place of a dash. */
const DASHES: Readonly<Partial<Record<HeroName, readonly string[]>>> = {
  angler: ["dive"],
  warhorse: ["shy", "wheel"],
}

export const isKnackDash = (event: GameEvent): boolean =>
  event.type === "knack" && !!DASHES[event.hero]?.includes(event.what)
