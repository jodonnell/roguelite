import type { FoeName } from "./index"

/** What a foe is made of, and so how it breaks, to the eye and to the ear. */
export type Matter =
  | "bell"
  | "cloth"
  | "crust"
  | "ghost"
  | "glass"
  | "ink"
  | "metal"
  | "paper"
  | "stone"
  | "wax"
  | "wood"

/** One that isn't told of here is plain glass. */
const MATTER: Readonly<Partial<Record<FoeName, Matter>>> = {
  battledore: "wood",
  biter: "paper",
  bridegone: "cloth",
  butlerfly: "cloth",
  buttress: "stone",
  candleback: "wax",
  cousin: "ghost",
  crumbailiff: "crust",
  dandelord: "cloth",
  dingle: "bell",
  eavesdropper: "cloth",
  insomniarch: "cloth",
  eiderdowager: "cloth",
  fortywink: "cloth",
  gavelkind: "wood",
  glimmer: "ghost",
  hatboa: "cloth",
  huffkin: "wood",
  hundredwight: "metal",
  inglecrook: "metal",
  hushpuppet: "cloth",
  leaflet: "paper",
  lonesole: "cloth",
  lumbago: "metal",
  moonbob: "metal",
  omnibus: "paper",
  overdue: "ghost",
  pewter: "metal",
  puddlewick: "wax",
  slipsmith: "metal",
  sloshpot: "ink",
  stenotaph: "stone",
  notarantula: "wax",
  tallboyar: "wood",
  tapewyrm: "cloth",
  tollcrab: "bell",
  treble: "metal",
  tureen: "glass",
}

export const madeOf = (kind: FoeName): Matter => MATTER[kind] ?? "glass"
