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
import { goldenNook } from "./goldenNook"
import { greatSpine } from "./greatSpine"
import { guardedHoard } from "./guardedHoard"
import { hangingLamps } from "./hangingLamps"
import { honeyCellar } from "./honeyCellar"
import { hungryLoft } from "./hungryLoft"
import { inkDrip } from "./inkDrip"
import { jarPantry } from "./jarPantry"
import { longShelves } from "./longShelves"
import { lowGallery } from "./lowGallery"
import { pageWell } from "./pageWell"
import { paperBridge } from "./paperBridge"
import { paperVault } from "./paperVault"
import { pendulumLoft } from "./pendulumLoft"
import { porch } from "./porch"
import { ribbonShelves } from "./ribbonShelves"
import { scullery } from "./scullery"
import { spikeWell } from "./spikeWell"
import { splitPantry } from "./splitPantry"
import { threeLofts } from "./threeLofts"
import { toadstools } from "./toadstools"
import { sunkenKitchen } from "./sunkenKitchen"
import { thimbleWell } from "./thimbleWell"
import { toothyPassage } from "./toothyPassage"
import { twinTowers } from "./twinTowers"
import { twoStairs } from "./twoStairs"
import { wickWalk } from "./wickWalk"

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
  goldenNook,
  greatSpine,
  guardedHoard,
  hangingLamps,
  honeyCellar,
  hungryLoft,
  inkDrip,
  jarPantry,
  longShelves,
  lowGallery,
  pageWell,
  paperBridge,
  paperVault,
  pendulumLoft,
  porch,
  ribbonShelves,
  scullery,
  spikeWell,
  splitPantry,
  sunkenKitchen,
  thimbleWell,
  threeLofts,
  toadstools,
  toothyPassage,
  twinTowers,
  twoStairs,
  wickWalk,
}
