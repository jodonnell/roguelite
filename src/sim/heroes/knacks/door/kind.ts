import type { FindName } from "@/src/sim/finds"
import type { Run } from "@/src/sim/state"

/** What his door is, by what he has found. */
type DoorKind = "plain" | "hatch" | "revolving" | "keeping"

const KINDS: Partial<Record<FindName, DoorKind>> = {
  cellarHatch: "hatch",
  revolvingDoor: "revolving",
  spareRoom: "keeping",
}

/** He has only one door, so the first that he has found is what it is. */
export const kindOfDoor = ({ finds: { has } }: Run): DoorKind => {
  for (const name of has) {
    const kind = KINDS[name]
    if (kind) return kind
  }
  return "plain"
}
