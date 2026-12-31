import type { RoomName } from "@/src/sim/rooms"
import type { Character } from "./character"
import { eggTimer } from "./eggTimer"
import { fineDesk } from "./fineDesk"
import { goldenNook } from "./goldenNook"
import { greatSpine } from "./greatSpine"
import { guardedHoard } from "./guardedHoard"
import { hangingLamps } from "./hangingLamps"
import { honeyCellar } from "./honeyCellar"
import { hungryLoft } from "./hungryLoft"
import { inkDrip } from "./inkDrip"
import { jarPantry } from "./jarPantry"
import { longShelves } from "./longShelves"

/** The rooms that are painted in a way of their own. */
export const characters: Partial<Record<RoomName, Character>> = {
  eggTimer,
  fineDesk,
  goldenNook,
  greatSpine,
  guardedHoard,
  hangingLamps,
  honeyCellar,
  hungryLoft,
  inkDrip,
  jarPantry,
  longShelves,
}
