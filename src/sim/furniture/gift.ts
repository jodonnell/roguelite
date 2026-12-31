import { boxOf, overlaps } from "@/src/sim/body"
import type { Gift } from "@/src/sim/hidden/lore"
import { CELL } from "@/src/sim/grid"
import type { RoomName } from "@/src/sim/rooms"
import type { Run } from "@/src/sim/state"
import { type FurnitureKind, setState, tell } from "./piece"

/** Where each of the sleeper's things has got to. */
const places: Partial<Record<RoomName, Gift>> = {
  starRoof: "slippers",
  carpBank: "spectacles",
  thirteenth: "tea",
}
const REACH = 46

/** What lies here, if the family has not found it yet. */
export const giftHere = (run: Run): Gift | null => {
  const { lore } = run.hidden
  const gift = places[run.castle.rooms[run.at].template]
  if (!lore || !gift || lore.gifts.includes(gift)) return null
  // It is the carp's own pair, until it has seen that they are honest people.
  return gift === "spectacles" && !lore.hasPaid ? null : gift
}

/** Something that somebody misses. Whoever touches it has it, and all who come after. */
export const gift: FurnitureKind = {
  step(piece, run) {
    const found = giftHere(run)
    const { lore } = run.hidden
    if (!found || !lore || piece.state !== "") return
    const y = piece.y - CELL * 0.7
    const box = {
      left: piece.x - REACH,
      right: piece.x + REACH,
      top: y - REACH,
      bottom: y + REACH,
    }
    if (!overlaps(box, boxOf(run.hero))) return
    lore.gifts.push(found)
    setState(piece, "found")
    tell(run, piece, "found", { x: piece.x, y })
  },
}
