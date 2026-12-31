import { sale } from "./auction"
import { music } from "./dancer"
import { duel } from "./duel"
import { studio } from "./easel"
import { errand } from "./errand"
import { furniture } from "./furniture"
import { pillowcase } from "./ghost"
import type { ActorArts } from "./look"
import { party } from "./party"
import { bank } from "./pig"
import { wedding } from "./wedding"
import { sevenYears } from "./years"

/** What all look like who take part in what happens. A new one goes in here. */
export const actorArts: ActorArts = {
  ...furniture,
  ...wedding,
  ...duel,
  ...errand,
  ...bank,
  ...studio,
  ...sale,
  ...party,
  ...music,
  pillowcase,
  sevenYears,
}
