import type { RoomName } from "@/src/sim/rooms"
import type { Character } from "./character"
import { eggTimer } from "./eggTimer"
import { fineDesk } from "./fineDesk"
import { paperVault } from "./paperVault"
import { porch } from "./porch"
import { scullery } from "./scullery"

/** The rooms that are painted in a way of their own. */
export const characters: Partial<Record<RoomName, Character>> = {
  eggTimer,
  fineDesk,
  paperVault,
  porch,
  scullery,
}
