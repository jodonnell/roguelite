import type { RoomName } from "@/src/sim/rooms"
import type { Character } from "./character"
import { bellRopes } from "./bellRopes"
import { eggTimer } from "./eggTimer"
import { fineDesk } from "./fineDesk"
import { flueClimb } from "./flueClimb"
import { giantTable } from "./giantTable"

/** The rooms that are painted in a way of their own. */
export const characters: Partial<Record<RoomName, Character>> = {
  bellRopes,
  eggTimer,
  fineDesk,
  flueClimb,
  giantTable,
}
