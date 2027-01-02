import type { RoomName } from "@/src/sim/rooms"
import type { Character } from "../characters/character"
import { spikeWell } from "./spikeWell"
import { theOdds } from "./theOdds"
import { thimbleWell } from "./thimbleWell"

/** How rooms of all parts of the castle look over the roofs, where they look otherwise. */
export const overRoofs: Partial<Record<RoomName, Character>> = {
  spikeWell,
  theOdds,
  thimbleWell,
}
