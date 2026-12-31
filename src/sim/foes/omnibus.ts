import type { FoeKind } from "./foe"
import { leapAtHero } from "./leap"

/** A fat book of many books. It leaps on heroes, and falls apart into leaflets. */
export const omnibus: FoeKind = {
  name: "Omnibus",
  mark: "m",
  width: 108,
  height: 104,
  health: 38,
  weight: 2.2,
  touch: 17,
  gold: 7,
  // A ward on it, or a thief while all look up.
  goesWith: ["dingle", "overdue", "gavelkind"],
  splitsInto: { kind: "leaflet", count: 3 },
  act: leapAtHero({
    noticesWithin: 760,
    idleSteps: 38,
    windupSteps: 36,
    restSteps: 52,
    up: 24,
    across: 11,
    flightSteps: 40,
  }),
}
