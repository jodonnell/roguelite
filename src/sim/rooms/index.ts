import { atticBeams } from "./atticBeams"
import { bellChamber } from "./bellChamber"
import { bookStairs } from "./bookStairs"
import { goldenNook } from "./goldenNook"
import { hangingLamps } from "./hangingLamps"
import { honeyCellar } from "./honeyCellar"
import { inkDrip } from "./inkDrip"
import { longShelves } from "./longShelves"
import { lowGallery } from "./lowGallery"
import { porch } from "./porch"
import { spikeWell } from "./spikeWell"
import { twinTowers } from "./twinTowers"
import type { RoomTemplate } from "./template"

/** Every room that a castle can be made of. */
export const rooms = {
  atticBeams,
  bellChamber,
  bookStairs,
  goldenNook,
  hangingLamps,
  honeyCellar,
  inkDrip,
  longShelves,
  lowGallery,
  porch,
  spikeWell,
  twinTowers,
} satisfies Record<string, RoomTemplate>

export type RoomName = keyof typeof rooms
