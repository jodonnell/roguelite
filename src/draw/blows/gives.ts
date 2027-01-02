import type { FoeName } from "@/src/sim/foes"
import { madeOf, type Matter } from "@/src/sim/foes/madeOf"

/** How a body that a blow has hit comes to rest again. */
export type Way =
  /** It is stiff: it tips over its feet, falls back, and rocks. */
  | "rocks"
  /** It hangs or stands by one end, and its other end swings. */
  | "sways"
  /** It is hard and thin, and trembles fast. */
  | "rings"
  /** Thick and soft all through, it wobbles. */
  | "wobbles"
  /** The blow runs through it as through a flag. */
  | "flaps"
  /** It keeps the dent for a moment, and then fills up again, and too much. */
  | "plumps"
  /** It is thrown out of its shape and back, again and again. */
  | "bounces"

export type Gives = Readonly<{
  way: Way
  /** How far it is pressed flat, where 1 is what glass gives. */
  flat: number
  /** How far it moves after that. */
  far: number
}>

const OF_MATTER: Readonly<Record<Matter, Gives>> = {
  bell: { way: "rocks", flat: 0.35, far: 1.3 },
  cloth: { way: "plumps", flat: 1.35, far: 1 },
  crust: { way: "rocks", flat: 0.6, far: 0.7 },
  ghost: { way: "flaps", flat: 0.8, far: 1.2 },
  glass: { way: "rocks", flat: 0.6, far: 0.8 },
  ink: { way: "wobbles", flat: 0.9, far: 1 },
  metal: { way: "rings", flat: 0.2, far: 1 },
  paper: { way: "flaps", flat: 0.7, far: 0.8 },
  rag: { way: "flaps", flat: 1, far: 1.1 },
  rubber: { way: "bounces", flat: 1.1, far: 1 },
  shell: { way: "rocks", flat: 0.3, far: 1.4 },
  stone: { way: "rocks", flat: 0.12, far: 0.5 },
  wax: { way: "wobbles", flat: 1, far: 0.9 },
  wood: { way: "rings", flat: 0.35, far: 0.8 },
}

/** Those whose build says more than what they are made of. */
const OWN: Readonly<Partial<Record<FoeName, Gives>>> = {
  // All legs: what is struck stays, and its head swings.
  circumspect: { way: "sways", flat: 0.2, far: 1 },
  dandelord: { way: "sways", flat: 0.7, far: 1.3 },
  gavelkind: { way: "rocks", flat: 0.25, far: 1 },
  hatboa: { way: "sways", flat: 0.6, far: 1 },
  inglecrook: { way: "rocks", flat: 0.15, far: 1.2 },
  lumbago: { way: "sways", flat: 0.3, far: 1 },
  moonbob: { way: "sways", flat: 0.12, far: 0.8 },
  omnibus: { way: "rocks", flat: 0.45, far: 0.8 },
  pewter: { way: "rocks", flat: 0.2, far: 0.5 },
  puddlewick: { way: "sways", flat: 0.7, far: 0.9 },
}

export const givesOf = (kind: FoeName): Gives =>
  OWN[kind] ?? OF_MATTER[madeOf(kind)]
