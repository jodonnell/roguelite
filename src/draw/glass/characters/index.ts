import type { RoomName } from "@/src/sim/rooms"
import type { Character } from "./character"
import { atticBeams } from "./atticBeams"
import { bellRopes } from "./bellRopes"
import { bookStairs } from "./bookStairs"
import { crookedClimb } from "./crookedClimb"
import { danceFloor } from "./danceFloor"
import { eggTimer } from "./eggTimer"
import { fineDesk } from "./fineDesk"
import { flueClimb } from "./flueClimb"
import { giantTable } from "./giantTable"

/** The rooms that are painted in a way of their own. */
export const characters: Partial<Record<RoomName, Character>> = {
  atticBeams,
  bellRopes,
  bookStairs,
  crookedClimb,
  danceFloor,
  eggTimer,
  fineDesk,
  flueClimb,
  giantTable,
}
