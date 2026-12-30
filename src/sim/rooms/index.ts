import { atticBeams } from "./atticBeams"
import { bellChamber } from "./bellChamber"
import { bookStairs } from "./bookStairs"
import { crookedClimb } from "./crookedClimb"
import { eggTimer } from "./eggTimer"
import { flueClimb } from "./flueClimb"
import { goldenNook } from "./goldenNook"
import { hangingLamps } from "./hangingLamps"
import { honeyCellar } from "./honeyCellar"
import { inkDrip } from "./inkDrip"
import { longShelves } from "./longShelves"
import { lowGallery } from "./lowGallery"
import { porch } from "./porch"
import { ribbonShelves } from "./ribbonShelves"
import { spikeWell } from "./spikeWell"
import { splitPantry } from "./splitPantry"
import { twinTowers } from "./twinTowers"
import type { RoomTemplate } from "./template"

/** Every room that a castle can be made of. */
export const rooms = {
  atticBeams,
  bellChamber,
  bookStairs,
  crookedClimb,
  eggTimer,
  flueClimb,
  goldenNook,
  hangingLamps,
  honeyCellar,
  inkDrip,
  longShelves,
  lowGallery,
  porch,
  ribbonShelves,
  spikeWell,
  splitPantry,
  twinTowers,
} satisfies Record<string, RoomTemplate>

export type RoomName = keyof typeof rooms
