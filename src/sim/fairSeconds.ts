import type { FoeName } from "./foes"

/*
 * How many seconds each kind of foe takes, as bots have measured it: `npm run balance fair`.
 * One is fought alone, from its first sight to the last blow, by all nine heroes, with a family as
 * weak as it is when it first gets to where the foe lives. What it falls apart into is counted in.
 */

type Fair = Readonly<{
  alone: number
  /** With a crown, if its kind has a champion. */
  crowned?: number
}>

export const FAIR_SECONDS: Partial<Record<FoeName, Fair>> = {
  alphabite: { alone: 1 },
  battledore: { alone: 3 },
  biter: { alone: 2, crowned: 9 },
  buttress: { alone: 3, crowned: 6 },
  candleback: { alone: 2, crowned: 6.5 },
  circumspect: { alone: 2.5 },
  crumbailiff: { alone: 3, crowned: 8 },
  dandelord: { alone: 4.5, crowned: 17.5 },
  dingle: { alone: 3, crowned: 15 },
  eavesdropper: { alone: 3 },
  fortywink: { alone: 1 },
  gavelkind: { alone: 3.5 },
  hatboa: { alone: 2.5 },
  hushpuppet: { alone: 2 },
  inglecrook: { alone: 1 },
  leaflet: { alone: 1.5, crowned: 7.5 },
  lonesole: { alone: 3, crowned: 9 },
  lumbago: { alone: 2 },
  moonbob: { alone: 7.5, crowned: 19 },
  omnibus: { alone: 2.5, crowned: 6 },
  overdue: { alone: 3, crowned: 13.5 },
  pewter: { alone: 1.5 },
  puddlewick: { alone: 2, crowned: 7.5 },
  rodomontade: { alone: 3 },
  rubric: { alone: 2.5 },
  skylurk: { alone: 2.5 },
  slipsmith: { alone: 3, crowned: 8 },
  sloshpot: { alone: 2, crowned: 8.5 },
  sockdolager: { alone: 5.5 },
  tapewyrm: { alone: 3.5, crowned: 14 },
  yolkel: { alone: 2 },
}
