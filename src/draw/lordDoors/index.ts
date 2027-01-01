import type { RoomName } from "@/src/sim/rooms"
import { bellChamber } from "./bellChamber"
import { dryingLoft } from "./dryingLoft"
import type { Gate } from "./gate"
import { lastWill } from "./lastWill"
import { longRoofs } from "./longRoofs"
import { longTable } from "./longTable"
import { organLoft } from "./organLoft"
import { recordHall } from "./recordHall"
import { topDrawer } from "./topDrawer"
import { wakingRoom } from "./wakingRoom"
import { weighHouse } from "./weighHouse"

/** The great door of each lord, by its hall. */
export const gates: Partial<Record<RoomName, Gate>> = {
  bellChamber,
  organLoft,
  dryingLoft,
  topDrawer,
  weighHouse,
  longRoofs,
  longTable,
  recordHall,
  lastWill,
  wakingRoom,
}
