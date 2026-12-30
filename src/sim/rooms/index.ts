import { atticBeams } from "./atticBeams"
import { bellChamber } from "./bellChamber"
import { bellRopes } from "./bellRopes"
import { bookStairs } from "./bookStairs"
import { fineDesk } from "./fineDesk"
import { goldenNook } from "./goldenNook"
import { hangingLamps } from "./hangingLamps"
import { honeyCellar } from "./honeyCellar"
import { inkDrip } from "./inkDrip"
import { longShelves } from "./longShelves"
import { lowGallery } from "./lowGallery"
import { porch } from "./porch"
import { spikeWell } from "./spikeWell"
import { twinTowers } from "./twinTowers"
import { weightLoft } from "./weightLoft"
import { wickWalk } from "./wickWalk"
import type { RoomTemplate } from "./template"

/** Every room that a castle can be made of. */
export const rooms = {
  atticBeams,
  bellChamber,
  bellRopes,
  bookStairs,
  fineDesk,
  goldenNook,
  hangingLamps,
  honeyCellar,
  inkDrip,
  longShelves,
  lowGallery,
  porch,
  spikeWell,
  twinTowers,
  weightLoft,
  wickWalk,
} satisfies Record<string, RoomTemplate>

export type RoomName = keyof typeof rooms
