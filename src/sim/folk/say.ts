import type { Run } from "@/src/sim/state"
import type { Guest } from "./folk"

/** How high over its feet it is that something comes from. */
const HIGH = 60

type Given = Readonly<{ gold?: number; health?: number }>

/** Says what one of the folk did just now, for whoever shows it or lets it be heard. */
export const say = (
  run: Run,
  { name, x, y }: Guest,
  what: string,
  { gold = 0, health = 0 }: Given = {},
) =>
  run.events.push({
    type: "folk",
    folk: name,
    what,
    gold,
    health,
    x,
    y: y - HIGH,
  })
