import type { FoeKind } from "./foe"
import { leapAtHero } from "./leap"

/** A few loose pages that skip about. What an omnibus leaves behind. */
export const leaflet: FoeKind = {
  name: "Leaflet",
  mark: "l",
  width: 50,
  height: 46,
  health: 9,
  weight: 0.6,
  touch: 7,
  gold: 3,
  // Loose pages come in heaps.
  goesWith: ["leaflet", "biter", "fortywink"],
  act: leapAtHero({
    noticesWithin: 900,
    idleSteps: 24,
    windupSteps: 26,
    restSteps: 26,
    up: 14.5,
    across: 9,
    flightSteps: 24,
  }),
}
