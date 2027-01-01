import { beam } from "./beam"
import type { CutLedge } from "./ledge"
import { shelf } from "./shelf"
import { table } from "./table"

/**
 * How each word is drawn that a room has for its ledges. One that isn't here is a
 * platform on chains.
 */
export const ledges: Readonly<Record<string, CutLedge>> = {
  beam,
  shelf,
  table,
}
