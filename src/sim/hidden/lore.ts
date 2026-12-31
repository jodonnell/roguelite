import type { FindName } from "@/src/sim/finds"
import type { HighLore } from "@/src/sim/secrets/high/lore"
import type { HiddenName } from "./names"

/** What somebody has lost in this castle, and would like to have back. */
export const GIFTS = ["slippers", "spectacles", "tea"] as const
export type Gift = (typeof GIFTS)[number]

/** What can be in the small house. It is in the next castle too, and not small there. */
export const TOYS = ["button", "coin", "cake", "door"] as const
export type Toy = (typeof TOYS)[number]

/** What Nobody wears, and has left lying about. */
export type Worn = "hat" | "coat" | "gloves"

/** What a family knows of the rooms that nobody knows of. It is handed down. */
export type Lore = {
  /** Those that one of them has been in. */
  seen: HiddenName[]
  /** The gold that lies with the carp, and whether it has ever paid any back. */
  deposit: number
  hasPaid: boolean
  /** The find that lies in the honest box. */
  box: FindName | null
  /** What they have found of the sleeper's things, and what they have brought to him. */
  gifts: Gift[]
  brought: Gift[]
  /** What was put into the small house last. */
  small: Toy
  /** Whether one of them has gone through the door of the small house. */
  hasSmallDoor: boolean
  /** What they have found of what Nobody wears. */
  worn: Worn[]
  /** Whether one of them has won. Some lamps burn only for such families. */
  hasWon: boolean
  /** What it knows of the secrets high up: see `secrets/high/`. */
  high?: HighLore
}

export const createLore = (): Lore => ({
  seen: [],
  deposit: 0,
  hasPaid: false,
  box: null,
  gifts: [],
  brought: [],
  small: "button",
  hasSmallDoor: false,
  worn: [],
  hasWon: false,
})

/** One that a run can add to, while the family keeps its own until that is over. */
export const copyLore = (lore: Lore): Lore => ({
  ...lore,
  seen: [...lore.seen],
  gifts: [...lore.gifts],
  brought: [...lore.brought],
  worn: [...lore.worn],
})

/** Whether the sleeper has got up. */
export const isAwake = ({ brought }: Lore) => brought.length === GIFTS.length
