import { atticBeams } from "./atticBeams"
import { bellChamber } from "./bellChamber"
import { bookStairs } from "./bookStairs"
import { crookedClimb } from "./crookedClimb"
import { danceFloor } from "./danceFloor"
import { eggTimer } from "./eggTimer"
import { flueClimb } from "./flueClimb"
import { giantTable } from "./giantTable"
import { goldenNook } from "./goldenNook"
import { greatSpine } from "./greatSpine"
import { hangingLamps } from "./hangingLamps"
import { honeyCellar } from "./honeyCellar"
import { inkDrip } from "./inkDrip"
import { longShelves } from "./longShelves"
import { lowGallery } from "./lowGallery"
import { pageWell } from "./pageWell"
import { paperBridge } from "./paperBridge"
import { porch } from "./porch"
import { ribbonShelves } from "./ribbonShelves"
import { spikeWell } from "./spikeWell"
import { splitPantry } from "./splitPantry"
import { sunkenKitchen } from "./sunkenKitchen"
import { threeLofts } from "./threeLofts"
import { toadstools } from "./toadstools"
import { toothyPassage } from "./toothyPassage"
import { twinTowers } from "./twinTowers"
import type { RoomTemplate } from "./template"

/** Every room that a castle can be made of. */
export const rooms = {
  atticBeams,
  bellChamber,
  bookStairs,
  crookedClimb,
  danceFloor,
  eggTimer,
  flueClimb,
  giantTable,
  goldenNook,
  greatSpine,
  hangingLamps,
  honeyCellar,
  inkDrip,
  longShelves,
  lowGallery,
  pageWell,
  paperBridge,
  porch,
  ribbonShelves,
  spikeWell,
  splitPantry,
  sunkenKitchen,
  threeLofts,
  toadstools,
  toothyPassage,
  twinTowers,
} satisfies Record<string, RoomTemplate>

export type RoomName = keyof typeof rooms
