import type { RoomName } from "@/src/sim/rooms"
import type { Character } from "./character"
import { paperVault } from "./paperVault"
import { porch } from "./porch"

/** The rooms that are painted in a way of their own. */
export const characters: Partial<Record<RoomName, Character>> = {
  paperVault,
  porch,
}
