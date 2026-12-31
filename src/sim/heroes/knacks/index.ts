import type { HeroName } from "@/src/sim/heroes"
import { bellguard, type BellguardKnack } from "./bellguard"
import { foxglove, type FoxgloveKnack } from "./foxglove"
import { grandmother, type GrandmotherKnack } from "./grandmother"
import { magpie, type MagpieKnack } from "./magpie"
import { miller, type MillerKnack } from "./miller"
import type { Knack } from "./knack"

/** What a hero's knack keeps. `of` tells whose it is, and so what there is. */
export type KnackState =
  BellguardKnack | FoxgloveKnack | GrandmotherKnack | MagpieKnack | MillerKnack

/** The knack of each hero. */
export const knacks: {
  readonly [Name in HeroName]: Knack<Extract<KnackState, { of: Name }>>
} = {
  bellguard,
  foxglove,
  grandmother,
  magpie,
  miller,
}
