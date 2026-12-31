import type { Boon } from "@/src/sim/folk/folk"
import type { FoeName } from "@/src/sim/foes"
import type { Run } from "@/src/sim/state"
import type { GiftName } from "./index"

/** Something that has come of a happening, and lasts until the hero falls. */
export type Gift = {
  name: GiftName
  steps: number
  counts: Record<string, number>
  /** Where it is, if it is anywhere. */
  x: number
  y: number
  wasX: number
  wasY: number
  /** Whose doing it is, if that was a foe. */
  foe?: FoeName
  /** It is used up. */
  isOver: boolean
}

export type GiftKind = Readonly<{
  /** What it is called on its card. */
  title: string
  /** What it does, in plain words. */
  does: string
  boon?: Boon
  counts?: Readonly<Record<string, number>>
  step?: (run: Run, gift: Gift) => void
}>
