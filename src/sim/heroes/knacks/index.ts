import type { HeroName } from "@/src/sim/heroes"
import { angler, type AnglerKnack } from "./angler"
import { bellguard, type BellguardKnack } from "./bellguard"
import { foxglove, type FoxgloveKnack } from "./foxglove"
import { grandmother, type GrandmotherKnack } from "./grandmother"
import { magpie, type MagpieKnack } from "./magpie"
import { miller, type MillerKnack } from "./miller"
import { warhorse, type WarhorseKnack } from "./warhorse"
import type { Knack } from "./knack"

/** What a hero's knack keeps. `of` tells whose it is, and so what there is. */
export type KnackState =
  | AnglerKnack
  | BellguardKnack
  | FoxgloveKnack
  | GrandmotherKnack
  | MagpieKnack
  | MillerKnack
  | WarhorseKnack

type Knacks = {
  readonly [Name in HeroName]: Knack<Extract<KnackState, { of: Name }>>
}
let knacks: Knacks | null = null

/**
 * The knack of each hero. They are put together only when one is needed, as the
 * rules call the knacks and the knacks call the rules: whichever file is read
 * first, the others are there by then.
 */
export const allKnacks = (): Knacks =>
  (knacks ??= {
    angler,
    bellguard,
    foxglove,
    grandmother,
    magpie,
    miller,
    warhorse,
  })
