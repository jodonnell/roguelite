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
  | "rag"
  | "rubber"
  | "shell"
  | "stone"
  | "wax"
  | "wood"

/** One that isn't told of here is plain glass. A lord tells it itself: see `lords/`. */
const MATTER: Readonly<Partial<Record<FoeName, Matter>>> = {
  alphabite: "ink",
  battledore: "wood",
  biter: "paper",
  blunderbust: "stone",
  buttress: "stone",
  candleback: "wax",
  circumspect: "metal",
  cousin: "ghost",
  crumbailiff: "crust",
  dandelord: "cloth",
  dingle: "bell",
  dustpanic: "metal",
  eavesdropper: "rag",
  fortywink: "cloth",
  gavelkind: "wood",
  glimmer: "ghost",
  hatboa: "cloth",
  highstrung: "paper",
  inglecrook: "metal",
  hushpuppet: "rag",
  leaflet: "paper",
  lonesole: "rubber",
  lumbago: "metal",
  moonbob: "metal",
  mortarboard: "stone",
  omnibus: "paper",
  overdue: "ghost",
  pewter: "metal",
  puddlewick: "wax",
  rodomontade: "metal",
  rubric: "rubber",
  slipsmith: "metal",
  sloshpot: "ink",
  sockdolager: "rag",
  tapewyrm: "rag",
  tureen: "glass",
  yolkel: "shell",
}

export const madeOf = (kind: FoeName): Matter =>
  lordOf(kind)?.madeOf ?? MATTER[kind] ?? "glass"
