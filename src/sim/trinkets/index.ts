import type { FoeName } from "@/src/sim/foes"
import { lordOf } from "@/src/sim/lords"
import { lordShotOf } from "@/src/sim/lords/shots"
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

/** What each foe has on it. One that isn't named has some brass. For lords see `lords/`. */
const POCKETS: Partial<Readonly<Record<FoeName, TrinketName>>> = {
  alphabite: "ink",
  battledore: "ribbon",
  biter: "ribbon",
  blunderbust: "brass",
  buttress: "brass",
  candleback: "flame",
  circumspect: "brass",
  dandelord: "ribbon",
  dingle: "bell",
  eavesdropper: "bell",
  hushpuppet: "ink",
  leaflet: "ribbon",
  lumbago: "flame",
  moonbob: "moon",
  mortarboard: "ribbon",
  omnibus: "brass",
  overdue: "stamp",
  puddlewick: "flame",
  rubric: "ribbon",
  rodomontade: "brass",
  sloshpot: "ink",
  sockdolager: "ribbon",
  tapewyrm: "stamp",
}

/** What a foe's shot is, once the magpie has it. For those of lords see `lords/`. */
const SHOTS: Partial<Readonly<Record<ShotLook, TrinketName>>> = {
  ball: "ink",
  chick: "ribbon",
  hoot: "bell",
  seed: "ribbon",
  drop: "flame",
  ember: "flame",
  gust: "ribbon",
  note: "bell",
  blot: "ink",
  knell: "bell",
  puddle: "flame",
  slate: "brass",
  wave: "bell",
}

export const trinketOfShot = (look: ShotLook): TrinketName =>
  lordShotOf(look)?.trinket ?? SHOTS[look] ?? "brass"

export const trinketOf = (name: FoeName): TrinketName =>
  lordOf(name)?.pocket ?? POCKETS[name] ?? "brass"
