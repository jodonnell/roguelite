import type { FindName } from "@/src/sim/finds"
import type { HiddenName } from "./names"

/** What a family knows of the rooms that nobody knows of. It is handed down. */
export type Lore = {
  /** Those that one of them has been in. */
  seen: HiddenName[]
  /** The gold that lies with the carp. */
  deposit: number
  /** The find that lies in the honest box. */
  box: FindName | null
}

export const createLore = (): Lore => ({ seen: [], deposit: 0, box: null })

/** One that a run can add to, while the family keeps its own until that is over. */
export const copyLore = (lore: Lore): Lore => ({
  ...lore,
  seen: [...lore.seen],
})
