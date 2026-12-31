import type { GameEvent } from "@/src/sim/events"
import type { Run } from "@/src/sim/state"
import { falls } from "./falls"
import { hits } from "./hits"
import { loot } from "./loot"
import { moves } from "./moves"
import type { Shows, Tools } from "./show"
import { weapons } from "./weapons"

const shows: Partial<Shows> = {
  ...falls,
  ...hits,
  ...loot,
  ...moves,
  ...weapons,
}

export const showEvent = (event: GameEvent, tools: Tools, run: Run) => {
  const show = shows[event.type] as
    ((event: GameEvent, tools: Tools, run: Run) => void) | undefined
  show?.(event, tools, run)
}
