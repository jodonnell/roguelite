import type { FoeName } from "./foes"

/*
 * How many seconds each kind of foe takes, as bots have measured it: `npm run balance fair`.
 * One is fought alone from its first sight to the last blow, by all heroes, with a family as weak as it is
 * when it first gets to where the foe lives. What it falls apart into is counted in.
 */

type Fair = Readonly<{
  alone: number
  /** With a crown, if its kind has a champion. */
  crowned?: number
}>

export const FAIR_SECONDS: Partial<Record<FoeName, Fair>> = {
  battledore: { alone: 6 },
  biter: { alone: 6, crowned: 15 },
  buttress: { alone: 6, crowned: 15 },
  candleback: { alone: 6, crowned: 15 },
  circumspect: { alone: 6 },
  crumbailiff: { alone: 6, crowned: 15 },
  dandelord: { alone: 6, crowned: 15 },
  dingle: { alone: 6, crowned: 15 },
  eavesdropper: { alone: 6 },
  fortywink: { alone: 6 },
  gavelkind: { alone: 6 },
  hatboa: { alone: 6 },
  hushpuppet: { alone: 6 },
  inglecrook: { alone: 6 },
  leaflet: { alone: 6, crowned: 15 },
  lonesole: { alone: 6, crowned: 15 },
  lumbago: { alone: 6 },
  moonbob: { alone: 6, crowned: 15 },
  omnibus: { alone: 6, crowned: 15 },
  overdue: { alone: 6, crowned: 15 },
  pewter: { alone: 6 },
  puddlewick: { alone: 6, crowned: 15 },
  rodomontade: { alone: 6 },
  rubric: { alone: 6 },
  skylurk: { alone: 6 },
  slipsmith: { alone: 6, crowned: 15 },
  sloshpot: { alone: 6, crowned: 15 },
  sockdolager: { alone: 6 },
  tapewyrm: { alone: 6, crowned: 15 },
  yolkel: { alone: 6 },
}
