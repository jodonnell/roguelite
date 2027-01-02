import { lordOf } from "@/src/sim/lords"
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

/** One that isn't told of here is plain glass. A lord tells it itself: see `lords/`. */
const MATTER: Readonly<Partial<Record<FoeName, Matter>>> = {
  alphabite: "ink",
  battledore: "wood",
  biter: "paper",
  buttress: "stone",
  candleback: "wax",
  cousin: "ghost",
  crumbailiff: "crust",
  dandelord: "cloth",
  dingle: "bell",
  eavesdropper: "cloth",
  fortywink: "cloth",
  gavelkind: "wood",
  glimmer: "ghost",
  hatboa: "cloth",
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
  tapewyrm: "cloth",
  tureen: "glass",
}

export const madeOf = (kind: FoeName): Matter =>
  lordOf(kind)?.madeOf ?? MATTER[kind] ?? "glass"
