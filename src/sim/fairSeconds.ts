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
  biter: { alone: 2, crowned: 5.5 },
  blunderbust: { alone: 1.5 },
  buttress: { alone: 4, crowned: 4.5 },
  candleback: { alone: 1.5, crowned: 5.5 },
  circumspect: { alone: 2.5 },
  crumbailiff: { alone: 2, crowned: 4.5 },
  dandelord: { alone: 4.5, crowned: 8 },
  dingle: { alone: 1, crowned: 6 },
  dustpanic: { alone: 2 },
  eavesdropper: { alone: 3 },
  fortywink: { alone: 1 },
  gavelkind: { alone: 3.5 },
  hatboa: { alone: 2.5 },
  highstrung: { alone: 3 },
  hushpuppet: { alone: 2 },
  inglecrook: { alone: 1.5 },
  leaflet: { alone: 1.5, crowned: 3 },
  lonesole: { alone: 3, crowned: 8 },
  lumbago: { alone: 2 },
  moonbob: { alone: 5, crowned: 5.5 },
  mortarboard: { alone: 1 },
  omnibus: { alone: 2.5, crowned: 8 },
  overdue: { alone: 3, crowned: 6 },
  pewter: { alone: 2 },
  puddlewick: { alone: 2, crowned: 3.5 },
  rodomontade: { alone: 3 },
  rubric: { alone: 2.5 },
  skylurk: { alone: 2.5 },
  slipsmith: { alone: 3, crowned: 7.5 },
  sloshpot: { alone: 1.5, crowned: 5 },
  sockdolager: { alone: 5.5 },
  tapewyrm: { alone: 3.5, crowned: 5 },
  yolkel: { alone: 1 },
}
