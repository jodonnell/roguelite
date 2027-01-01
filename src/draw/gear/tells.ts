import type { Item } from "@/src/sim/gear"
import { compare } from "@/src/sim/gear/compare"
import type { Run } from "@/src/sim/state"
import { amountOf } from "./card"

/** What a piece does by itself, in a few plain words: the two things that matter most. */
export const tellPiece = (
  { heir, levels }: Pick<Run, "heir" | "levels">,
  item: Item,
): string =>
  compare({ heir, levels, gear: { worn: {} } }, item)
    .changes.slice(0, 2)
    .map((change) => `${amountOf(change)} ${change.words}`)
    .join(", ")
