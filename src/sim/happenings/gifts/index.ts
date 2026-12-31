import type { GiftKind } from "./gift"
import { credit, debt, wanted } from "./money"
import { haunt } from "./haunt"
import { owes } from "./owes"
import { parcel } from "./parcel"
import { plain } from "./plain"
import { luck, years } from "./years"
import { wish } from "./wish"
import { notes } from "./notes"

/** All that can come of a happening for the rest of a run. A new one goes in here. */
const gifts = {
  ...plain,
  haunt,
  notes,
  wish,
  years,
  luck,
  debt,
  wanted,
  credit,
  parcel,
  owes,
} satisfies Readonly<Record<string, GiftKind>>

export type GiftName = keyof typeof gifts

export const giftKindOf = (name: GiftName): GiftKind => gifts[name]
