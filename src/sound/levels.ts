import type { Cue } from "./cues"
import { softer, type Synth } from "./synth"

/*
 * All warnings are to be about as loud as each other, however they are made. How much
 * louder or softer each has to be for that was measured: see `npm run sounds warnings`.
 */
const LEVELS: Readonly<Record<string, number>> = {
  "airMail 1": 1.85,
  "airMail 2": 0.83,
  "backtalker warns": 0.85,
  battledore: 0.79,
  "battledore return": 1.4,
  "bellwether 1": 1.16,
  "biter trick": 0.88,
  "bridegone boots": 1.14,
  "bridegone feet": 1.53,
  "bridegone string": 1.4,
  buttress: 1.55,
  "buttress trick": 1.29,
  candleback: 0.75,
  "candleback trick": 0.82,
  "cannon burns": 0.7,
  "chandelier cut": 0.88,
  cousin: 0.85,
  "crumbailiff roll": 1.16,
  "crumbailiff trick": 1.6,
  dandelord: 0.69,
  "dandelord trick": 0.88,
  dingle: 1.13,
  "dingle drop": 1.45,
  "dingle trick": 1.34,
  dinnerGong: 1.73,
  eavesdropper: 0.82,
  "doubles 1": 0.88,
  "eiderdowager hem": 0.94,
  "eiderdowager honk": 0.99,
  "eiderdowager leak": 0.55,
  "eiderdowager moult": 1.6,
  "eiderdowager pillows": 1.18,
  "eiderdowager quills": 0.71,
  "eiderdowager tuck": 0.84,
  "fitting 1": 1.02,
  flatIron: 2.66,
  fortywink: 1.59,
  gavelkind: 1.11,
  glimmer: 0.5,
  hatboa: 0.49,
  "huffkin barge": 1.34,
  "huffkin chord": 3.26,
  "huffkin pogo": 0.89,
  "huffkin puffs": 0.79,
  "huffkin rope": 1.12,
  "huffkin skylark": 0.58,
  "huffkin umbrella": 0.72,
  "hungHat 1": 1.42,
  "hungHat 2": 0.63,
  "hundredwight bowl": 1.2,
  "hundredwight hang": 1.26,
  "hundredwight heave": 1.97,
  "hundredwight leap": 3.05,
  "hundredwight ounces": 1.55,
  "hundredwight plumb": 1.3,
  "hundredwight whirl": 1.23,
  hushpuppet: 0.68,
  leaflet: 1.68,
  "leaflet trick": 0.87,
  lonesole: 1.38,
  "lonesole trick": 1.34,
  lumbago: 1.33,
  moonbob: 1.71,
  "moonbob trick": 1.32,
  "mouseTrap creaks": 1.35,
  "notarantula bath": 0.88,
  "notarantula carpet": 1.16,
  "notarantula cat": 0.88,
  "notarantula tea": 1.19,
  "nobody clap": 0.67,
  "nobody fetch": 2.34,
  "nobody shove": 1.15,
  "nobody slap": 0.74,
  "nobody sweep": 1.24,
  omnibus: 1.45,
  "omnibus snap": 1.5,
  "overdue trick": 0.5,
  "pincers 1": 1.55,
  puddlewick: 1.47,
  "puddlewick round": 1.1,
  "saw cracks": 1.29,
  skylurk: 0.65,
  "slipsmith squirt": 0.82,
  sloshpot: 1.25,
  "sloshpot lead": 1.25,
  "sloshpot trick": 0.67,
  sockdolager: 0.53,
  "stenotaph bellows": 1,
  "stenotaph clapper": 2,
  "stenotaph cross": 0.83,
  "stenotaph quilt": 1.86,
  "stenotaph rule": 0.63,
  "stenotaph stamp": 1.48,
  "stenotaph stays": 0.89,
  "stenotaph stop": 0.68,
  "tallboyar leans": 1.3,
  "tallboyar shuts": 0.73,
  "tapewyrm reel": 0.75,
  "tollcrab clapper": 1.52,
  "tollcrab clapperAgain": 1.32,
  "tollcrab drop": 0.89,
  "tollcrab fetch": 0.86,
  "tollcrab hang": 1.31,
  "tollcrab nipAgain": 0.9,
  "tollcrab peal": 0.86,
  "tollcrab pounce": 2.95,
  "tollcrab pounceAgain": 2.82,
  "tollcrab pull": 2.08,
  "tollcrab rebound": 1.4,
  "tollcrab scuttle": 0.61,
  "tollcrab toll": 1.66,
  "torch 1": 0.78,
  "torch 2": 2.75,
  "torch 3": 0.66,
  toyRam: 2.73,
  "trap blot": 1.41,
  "trap choir": 0.77,
  "trap cuckoo": 0.47,
  "trap express": 0.33,
  "trap hotoven": 0.8,
  "trap lastword": 0.78,
  "trap lens": 0.47,
  "trap mirror": 0.43,
  "trap needle": 0.54,
  "trap overboil": 0.75,
  "trap proofreader": 1.3,
  "trap quarterhand": 1.37,
  "trap rug": 0.79,
  "trap snapfolio": 0.78,
  "trap snore": 0.66,
  "trap toaster": 0.73,
  "trap tolledfloor": 0.72,
  "trap tomes": 1.33,
  "trap upright": 1.15,
  "trap usher": 1.86,
  "trap yawn": 0.87,
  "treble chord": 1.23,
  "treble dive": 0.81,
  "treble rope": 1.45,
  "treble timber": 0.54,
  "treble umbrella": 0.56,
  "treble yodel": 0.87,
  tureen: 0.6,
  "vespergilt dons": 0.7,
  "vespergilt drop": 0.82,
  "vespergilt purse": 0.62,
  "vespergilt rush": 0.47,
  "vespergilt throw": 0.82,
}

/** As loud as the others of its kind. */
export const evened = (synth: Synth, name: string): Synth => {
  const level = LEVELS[name.trim()]
  return level === undefined ? synth : softer(synth, level)
}

/**
 * What was far louder than all others of its kind, or than the warnings that it falls
 * among, is turned down by this: see `node scripts/sounds/fights.mjs often`.
 */
const TURNED_DOWN: Readonly<Record<string, number>> = {
  "antic hushpuppet shh": 0.55,
  "antic rodomontade strikes": 0.6,
  "antic sockdolager bursts": 0.6,
  "foeStrike hushpuppet": 0.65,
  "furniture chimneyPot puffs": 0.6,
  "knack bellguard broke": 0.8,
  "knack bellguard ring": 0.75,
  "knack grandmother riposte": 0.5,
  "knack magpie brass": 0.65,
  "knack magpie stole": 0.65,
  "knack miller boom": 0.75,
  "knack warhorse fullTilt": 0.75,
  "upgrade luckyPenny lucky": 0.65,
}

/** How loud a cue is, as a part of what its sound says. */
export const levelOf = (cue: Cue): number => {
  switch (cue.type) {
    case "knack":
      return TURNED_DOWN[`knack ${cue.hero} ${cue.what}`] ?? 1
    case "furniture":
      return TURNED_DOWN[`furniture ${cue.piece} ${cue.what}`] ?? 1
    case "upgrade":
      return TURNED_DOWN[`upgrade ${cue.upgrade} ${cue.what}`] ?? 1
    case "antic":
      return TURNED_DOWN[`antic ${cue.foe} ${cue.what}`] ?? 1
    case "foeStrike":
      return TURNED_DOWN[`foeStrike ${cue.foe} ${cue.attack}`.trim()] ?? 1
    default:
      return 1
  }
}
