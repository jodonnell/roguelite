import { type FoeName, foes } from "@/src/sim/foes"
import type { FoeKind } from "@/src/sim/foes/foe"
import type { ShotLook } from "@/src/sim/shots"
import { brass } from "./brass"
import { flame } from "./flame"
import { bell } from "./bell"
import { ink } from "./ink"
import { ribbon } from "./ribbon"
import { moon } from "./moon"
import { stamp } from "./stamp"
import type { Trinket } from "./trinket"

/** All that can be stolen. */
export const trinkets = {
  bell,
  brass,
  flame,
  ink,
  moon,
  ribbon,
  stamp,
} satisfies Record<string, Trinket>

export type TrinketName = keyof typeof trinkets

/** What each foe has on it. One that isn't named has some brass, or a bell if it is a boss. */
export const POCKETS: Partial<Readonly<Record<FoeName, TrinketName>>> = {
  battledore: "ribbon",
  biter: "ribbon",
  bridegone: "brass",
  butlerfly: "ribbon",
  buttress: "brass",
  candleback: "flame",
  circumspect: "brass",
  dandelord: "ribbon",
  dingle: "bell",
  eavesdropper: "bell",
  eiderdowager: "brass",
  huffkin: "brass",
  notarantula: "ink",
  tallboyar: "ribbon",
  hundredwight: "moon",
  hushpuppet: "ink",
  insomniarch: "brass",
  leaflet: "ribbon",
  lumbago: "flame",
  moonbob: "moon",
  omnibus: "brass",
  overdue: "stamp",
  puddlewick: "flame",
  rubric: "ribbon",
  rodomontade: "brass",
  sloshpot: "ink",
  sockdolager: "ribbon",
  stenotaph: "ink",
  tapewyrm: "stamp",
  tollcrab: "bell",
  treble: "bell",
}

/** What a foe's shot is, once the magpie has it. */
const SHOTS: Partial<Readonly<Record<ShotLook, TrinketName>>> = {
  ball: "ink",
  chick: "ribbon",
  hoot: "bell",
  seed: "ribbon",
  drop: "flame",
  ember: "flame",
  gust: "ribbon",
  note: "bell",
  bell: "bell",
  blot: "ink",
  chip: "bell",
  button: "ribbon",
  down: "ribbon",
  groan: "bell",
  honk: "bell",
  knell: "bell",
  ounce: "brass",
  pillow: "ribbon",
  puff: "ribbon",
  puddle: "flame",
  quaver: "bell",
  quill: "ribbon",
  slate: "brass",
  squeal: "bell",
  wave: "bell",
}

export const trinketOfShot = (look: ShotLook): TrinketName =>
  SHOTS[look] ?? "brass"

export const trinketOf = (name: FoeName): TrinketName => {
  const { isBoss }: FoeKind = foes[name]
  return POCKETS[name] ?? (isBoss ? "bell" : "brass")
}
