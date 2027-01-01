import { chandelier, type ChandelierCraft } from "./chandelier"
import { dachshund, type DachshundCraft } from "./dachshund"
import { fiddle, type FiddleCraft } from "./fiddle"
import { gong, type GongCraft } from "./gong"
import { ladle, type LadleCraft } from "./ladle"
import { net, type NetCraft } from "./net"
import { pancake, type PancakeCraft } from "./pancake"
import { rollingPin, type RollingPinCraft } from "./rollingPin"
import { sloth, type SlothCraft } from "./sloth"
import { smoker, type SmokerCraft } from "./smoker"
import { suitcase, type SuitcaseCraft } from "./suitcase"
import { tuningFork, type TuningForkCraft } from "./tuningFork"
import type { Way } from "./way"
import { windupKey, type WindupKeyCraft } from "./windupKey"
import { woodpecker, type WoodpeckerCraft } from "./woodpecker"

/** What a weapon keeps. `of` tells which it is, and so what there is. */
export type Craft =
  | ChandelierCraft
  | DachshundCraft
  | FiddleCraft
  | GongCraft
  | LadleCraft
  | NetCraft
  | PancakeCraft
  | RollingPinCraft
  | SlothCraft
  | SmokerCraft
  | SuitcaseCraft
  | TuningForkCraft
  | WindupKeyCraft
  | WoodpeckerCraft

/** The weapons that have a way of their own. */
export type CraftName = Craft["of"]
type Ways = {
  readonly [Name in CraftName]: Way<Extract<Craft, { of: Name }>>
}
let ways: Ways | null = null

/**
 * The way of each weapon that has one. They are put together only when one is
 * needed, as the knacks are: the rules call the ways, and the ways the rules.
 */
export const allWays = (): Ways =>
  (ways ??= {
    chandelier,
    dachshund,
    fiddle,
    gong,
    ladle,
    net,
    pancake,
    rollingPin,
    sloth,
    smoker,
    suitcase,
    tuningFork,
    windupKey,
    woodpecker,
  })
