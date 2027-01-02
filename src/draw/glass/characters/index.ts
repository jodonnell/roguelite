import type { RoomName } from "@/src/sim/rooms"
import { cellarBend } from "./cellarBend"
import type { Character } from "./character"
import { frontHall } from "./frontHall"
import { guardRoom } from "./guardRoom"
import { spareRoom } from "./spareRoom"
import { ironingDay } from "./ironingDay"
import { dollsHouse } from "./dollsHouse"
import { chimneyRow } from "./chimneyRow"
import { dryDock } from "./dryDock"
import { vaneRoof } from "./vaneRoof"
import { countingRoom } from "./countingRoom"
import { writingMachine } from "./writingMachine"
import { tornDays } from "./tornDays"
import { atticBeams } from "./atticBeams"
import { bandRoom } from "./bandRoom"
import { bellChamber } from "./bellChamber"
import { organLoft } from "./organLoft"
import { dryingLoft } from "./dryingLoft"
import { topDrawer } from "./topDrawer"
import { weighHouse } from "./weighHouse"
import { bellRopes } from "./bellRopes"
import { bookStairs } from "./bookStairs"
import { cloakroom } from "./cloakroom"
import { crookedClimb } from "./crookedClimb"
import { danceFloor } from "./danceFloor"
import { dumbwaiter } from "./dumbwaiter"
import { eggTimer } from "./eggTimer"
import { fineDesk } from "./fineDesk"
import { fittingRoom } from "./fittingRoom"
import { flueClimb } from "./flueClimb"
import { galleryOfOne } from "./galleryOfOne"
import { giantTable } from "./giantTable"
import { longFall } from "./longFall"
import { pageClimb } from "./pageClimb"
import { recordHall } from "./recordHall"
import { lastWill } from "./lastWill"
import { margin } from "./margin"
import { ridge } from "./ridge"
import { redPen } from "./redPen"
import { runOn } from "./runOn"
import { soupWell } from "./soupWell"
import { lateBreakfast } from "./lateBreakfast"
import { goodRoom } from "./goodRoom"
import { twoMinds } from "./twoMinds"
import { lostSong } from "./lostSong"
import { quarterPast } from "./quarterPast"
import { highNoon } from "./highNoon"
import { contraryRoom } from "./contraryRoom"
import { cuckooStair } from "./cuckooStair"
import { dormitory } from "./dormitory"
import { ovenDoor } from "./ovenDoor"
import { quietPlease } from "./quietPlease"
import { doubleBed } from "./doubleBed"
import { snoringRoof } from "./snoringRoof"
import { moveAlong } from "./moveAlong"
import { nurseryLine } from "./nurseryLine"
import { mendingRoom } from "./mendingRoom"
import { goldenNook } from "./goldenNook"
import { greatSpine } from "./greatSpine"
import { guardedHoard } from "./guardedHoard"
import { hangingLamps } from "./hangingLamps"
import { honeyCellar } from "./honeyCellar"
import { hungryLoft } from "./hungryLoft"
import { inkDrip } from "./inkDrip"
import { jarPantry } from "./jarPantry"
import { landing } from "./landing"
import { laidTable } from "./laidTable"
import { longRoofs } from "./longRoofs"
import { longShelves } from "./longShelves"
import { lostProperty } from "./lostProperty"
import { longTable } from "./longTable"
import { longWelcome } from "./longWelcome"
import { lowGallery } from "./lowGallery"
import { nearlyThrone } from "./nearlyThrone"
import { pageWell } from "./pageWell"
import { pantryDrop } from "./pantryDrop"
import { paperBridge } from "./paperBridge"
import { paperVault } from "./paperVault"
import { pendulumLoft } from "./pendulumLoft"
import { porch } from "./porch"
import { ribbonShelves } from "./ribbonShelves"
import { scullery } from "./scullery"
import { spikeWell } from "./spikeWell"
import { starRoof } from "./starRoof"
import { carpBank } from "./carpBank"
import { backOfPictures } from "./backOfPictures"
import { quiltHills } from "./quiltHills"
import { leaveOne } from "./leaveOne"
import { thirteenth } from "./thirteenth"
import { smallHouse } from "./smallHouse"
import { otherSide } from "./otherSide"
import { stillKitchen } from "./stillKitchen"
import { splitPantry } from "./splitPantry"
import { threeLofts } from "./threeLofts"
import { toadstools } from "./toadstools"
import { sunkenKitchen } from "./sunkenKitchen"
import { thimbleWell } from "./thimbleWell"
import { toothyPassage } from "./toothyPassage"
import { twinTowers } from "./twinTowers"
import { twoStairs } from "./twoStairs"
import { underTheBed } from "./underTheBed"
import { wakingRoom } from "./wakingRoom"
import { wickWalk } from "./wickWalk"
import { theHem } from "./theHem"
import { theOdds } from "./theOdds"
import { tooManyDoors } from "./tooManyDoors"

/** The rooms that are painted in a way of their own. */
export const characters: Partial<Record<RoomName, Character>> = {
  frontHall,
  guardRoom,
  spareRoom,
  ironingDay,
  dollsHouse,
  chimneyRow,
  dryDock,
  vaneRoof,
  countingRoom,
  writingMachine,
  tornDays,
  atticBeams,
  bandRoom,
  bellChamber,
  organLoft,
  dryingLoft,
  topDrawer,
  weighHouse,
  longRoofs,
  bellRopes,
  bookStairs,
  cellarBend,
  cloakroom,
  crookedClimb,
  danceFloor,
  dumbwaiter,
  eggTimer,
  fineDesk,
  fittingRoom,
  flueClimb,
  galleryOfOne,
  giantTable,
  longFall,
  pageClimb,
  recordHall,
  lastWill,
  redPen,
  margin,
  ridge,
  soupWell,
  lateBreakfast,
  goodRoom,
  twoMinds,
  lostSong,
  quarterPast,
  highNoon,
  contraryRoom,
  cuckooStair,
  dormitory,
  moveAlong,
  quietPlease,
  ovenDoor,
  doubleBed,
  snoringRoof,
  nurseryLine,
  mendingRoom,
  goldenNook,
  greatSpine,
  guardedHoard,
  hangingLamps,
  honeyCellar,
  hungryLoft,
  inkDrip,
  jarPantry,
  laidTable,
  landing,
  longShelves,
  lostProperty,
  longTable,
  longWelcome,
  lowGallery,
  nearlyThrone,
  pageWell,
  pantryDrop,
  paperBridge,
  paperVault,
  pendulumLoft,
  porch,
  ribbonShelves,
  scullery,
  spikeWell,
  starRoof,
  carpBank,
  backOfPictures,
  quiltHills,
  leaveOne,
  thirteenth,
  smallHouse,
  otherSide,
  stillKitchen,
  splitPantry,
  sunkenKitchen,
  thimbleWell,
  threeLofts,
  toadstools,
  toothyPassage,
  twinTowers,
  twoStairs,
  underTheBed,
  wickWalk,
  wakingRoom,
  theHem,
  theOdds,
  tooManyDoors,
  runOn,
}
