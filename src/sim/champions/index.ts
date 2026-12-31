import type { FoeName } from "@/src/sim/foes"
import { biter } from "./biter"
import { buttress } from "./buttress"
import type { Champion } from "./champion"
import { leaflet } from "./leaflet"
import { overdue } from "./overdue"

/** Who may come as a champion, once in a while: see `crown.ts`. */
export const champions: Partial<Record<FoeName, Champion>> = {
  biter,
  buttress,
  leaflet,
  overdue,
}
