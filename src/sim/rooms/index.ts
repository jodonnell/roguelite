import { frontHall } from "./frontHall"
import { ironingDay } from "./ironingDay"
import { dollsHouse } from "./dollsHouse"
import { chimneyRow } from "./chimneyRow"
import { vaneRoof } from "./vaneRoof"
import { countingRoom } from "./countingRoom"
import { writingMachine } from "./writingMachine"
import { tornDays } from "./tornDays"
import { atticBeams } from "./atticBeams"
import { bellChamber } from "./bellChamber"
import { bellRopes } from "./bellRopes"
import { bookStairs } from "./bookStairs"
import { cellarBend } from "./cellarBend"
import { crookedClimb } from "./crookedClimb"
import { danceFloor } from "./danceFloor"
import { dryDock } from "./dryDock"
import { dryingLoft } from "./dryingLoft"
import { dumbwaiter } from "./dumbwaiter"
import { eggTimer } from "./eggTimer"
import { fineDesk } from "./fineDesk"
import { fittingRoom } from "./fittingRoom"
import { flueClimb } from "./flueClimb"
import { galleryOfOne } from "./galleryOfOne"
import { giantTable } from "./giantTable"
import { goldenNook } from "./goldenNook"
import { greatSpine } from "./greatSpine"
import { guardedHoard } from "./guardedHoard"
import { hangingLamps } from "./hangingLamps"
import { honeyCellar } from "./honeyCellar"
import { hungryLoft } from "./hungryLoft"
import { inkDrip } from "./inkDrip"
import { jarPantry } from "./jarPantry"
import { laidTable } from "./laidTable"
import { longShelves } from "./longShelves"
import { lostProperty } from "./lostProperty"
import { lowGallery } from "./lowGallery"
import { nearlyThrone } from "./nearlyThrone"
import { organLoft } from "./organLoft"
import { pageWell } from "./pageWell"
import { paperBridge } from "./paperBridge"
import { paperVault } from "./paperVault"
import { porch } from "./porch"
import { recordHall } from "./recordHall"
import { ribbonShelves } from "./ribbonShelves"
import { scullery } from "./scullery"
import { spikeWell } from "./spikeWell"
import { splitPantry } from "./splitPantry"
import { starRoof } from "./starRoof"
import { carpBank } from "./carpBank"
import { backOfPictures } from "./backOfPictures"
import { quiltHills } from "./quiltHills"
import { leaveOne } from "./leaveOne"
import { thirteenth } from "./thirteenth"
import { smallHouse } from "./smallHouse"
import { otherSide } from "./otherSide"
import { stillKitchen } from "./stillKitchen"
import { sunkenKitchen } from "./sunkenKitchen"
import { theHem } from "./theHem"
import { theOdds } from "./theOdds"
import { thimbleWell } from "./thimbleWell"
import { threeLofts } from "./threeLofts"
import { topDrawer } from "./topDrawer"
import { lastWill } from "./lastWill"
import { toadstools } from "./toadstools"
import { toothyPassage } from "./toothyPassage"
import { tooManyDoors } from "./tooManyDoors"
import { twinTowers } from "./twinTowers"
import { twoStairs } from "./twoStairs"
import { pendulumLoft } from "./pendulumLoft"
import { longRoofs } from "./longRoofs"
import { wakingRoom } from "./wakingRoom"
import { weighHouse } from "./weighHouse"
import { wickWalk } from "./wickWalk"
import { cloakroom } from "./cloakroom"
import { longWelcome } from "./longWelcome"
import { pantryDrop } from "./pantryDrop"
import { bandRoom } from "./bandRoom"
import { spareRoom } from "./spareRoom"
import { guardRoom } from "./guardRoom"
import { longTable } from "./longTable"
import { longFall } from "./longFall"
import { soupWell } from "./soupWell"
import { twoMinds } from "./twoMinds"
import { lostSong } from "./lostSong"
import { goodRoom } from "./goodRoom"
import { redPen } from "./redPen"
import { runOn } from "./runOn"
import { landing } from "./landing"
import { margin } from "./margin"
import { ridge } from "./ridge"
import { lateBreakfast } from "./lateBreakfast"
import { pageClimb } from "./pageClimb"
import { quarterPast } from "./quarterPast"
import { highNoon } from "./highNoon"
import { contraryRoom } from "./contraryRoom"
import { cuckooStair } from "./cuckooStair"
import { dormitory } from "./dormitory"
import { ovenDoor } from "./ovenDoor"
import { quietPlease } from "./quietPlease"
import { moveAlong } from "./moveAlong"
import { nurseryLine } from "./nurseryLine"
import { mendingRoom } from "./mendingRoom"
import { doubleBed } from "./doubleBed"
import { snoringRoof } from "./snoringRoof"
import { underTheBed } from "./underTheBed"
import type { RoomTemplate } from "./template"

/** Every room that a castle can be made of. */
export const rooms = {
  atticBeams,
  tornDays,
  writingMachine,
  countingRoom,
  vaneRoof,
  chimneyRow,
  dollsHouse,
  frontHall,
  ironingDay,
  bellChamber,
  bellRopes,
  bookStairs,
  cellarBend,
  crookedClimb,
  danceFloor,
  dryDock,
  dryingLoft,
  dumbwaiter,
  eggTimer,
  fineDesk,
  flueClimb,
  galleryOfOne,
  giantTable,
  goldenNook,
  goodRoom,
  greatSpine,
  guardedHoard,
  hangingLamps,
  highNoon,
  honeyCellar,
  hungryLoft,
  inkDrip,
  jarPantry,
  laidTable,
  landing,
  lateBreakfast,
  longFall,
  longShelves,
  lostProperty,
  lostSong,
  lowGallery,
  margin,
  nearlyThrone,
  organLoft,
  pageClimb,
  pageWell,
  paperBridge,
  paperVault,
  pendulumLoft,
  fittingRoom,
  porch,
  ridge,
  quarterPast,
  contraryRoom,
  cuckooStair,
  dormitory,
  moveAlong,
  nurseryLine,
  mendingRoom,
  redPen,
  recordHall,
  ribbonShelves,
  scullery,
  soupWell,
  spikeWell,
  splitPantry,
  starRoof,
  carpBank,
  backOfPictures,
  quiltHills,
  leaveOne,
  thirteenth,
  smallHouse,
  otherSide,
  stillKitchen,
  sunkenKitchen,
  theHem,
  theOdds,
  thimbleWell,
  threeLofts,
  toadstools,
  topDrawer,
  lastWill,
  toothyPassage,
  tooManyDoors,
  twinTowers,
  twoMinds,
  twoStairs,
  wickWalk,
  cloakroom,
  longWelcome,
  pantryDrop,
  bandRoom,
  spareRoom,
  guardRoom,
  weighHouse,
  longRoofs,
  wakingRoom,
  longTable,
  quietPlease,
  ovenDoor,
  doubleBed,
  snoringRoof,
  runOn,
  underTheBed,
} satisfies Record<string, RoomTemplate>

export type RoomName = keyof typeof rooms
