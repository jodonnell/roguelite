import type { RoomName } from "@/src/sim/rooms"
import type { Character } from "./character"
import { eggTimer } from "./eggTimer"
import { fineDesk } from "./fineDesk"
import { pageWell } from "./pageWell"
import { paperVault } from "./paperVault"
import { pendulumLoft } from "./pendulumLoft"
import { porch } from "./porch"
import { scullery } from "./scullery"
import { spikeWell } from "./spikeWell"

/** The rooms that are painted in a way of their own. */
export const characters: Partial<Record<RoomName, Character>> = {
  eggTimer,
  fineDesk,
  pageWell,
  paperVault,
  pendulumLoft,
  porch,
  scullery,
  spikeWell,
}
