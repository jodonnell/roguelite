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
import { longFall } from "./longFall"
import { pageClimb } from "./pageClimb"
import { redPen } from "./redPen"
import { soupWell } from "./soupWell"
import { lateBreakfast } from "./lateBreakfast"
import { goodRoom } from "./goodRoom"
import { twoMinds } from "./twoMinds"
import { lostSong } from "./lostSong"
import { quarterPast } from "./quarterPast"
import { highNoon } from "./highNoon"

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
  longFall,
  pageClimb,
  redPen,
  soupWell,
  lateBreakfast,
  goodRoom,
  twoMinds,
  lostSong,
  quarterPast,
  highNoon,
}
