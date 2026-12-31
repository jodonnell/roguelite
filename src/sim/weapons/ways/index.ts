import { bolster, type BolsterCraft } from "./bolster"
import { broom, type BroomCraft } from "./broom"
import { chandelier, type ChandelierCraft } from "./chandelier"
import { dachshund, type DachshundCraft } from "./dachshund"
import { fiddle, type FiddleCraft } from "./fiddle"
import { pancake, type PancakeCraft } from "./pancake"
import { quill, type QuillCraft } from "./quill"
import type { Way } from "./way"

/** What a weapon keeps. `of` tells which it is, and so what there is. */
export type Craft =
  | BolsterCraft
  | BroomCraft
  | ChandelierCraft
  | DachshundCraft
  | FiddleCraft
  | PancakeCraft
  | QuillCraft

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
  (ways ??= { bolster, broom, chandelier, dachshund, fiddle, pancake, quill })
