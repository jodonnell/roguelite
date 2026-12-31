import type { GameEvent } from "@/src/sim/events"
import type { Run } from "@/src/sim/state"
import { moves } from "./moves"
import type { Shows, Tools } from "./show"

const shows: Partial<Shows> = {
  ...moves,
}

export const showEvent = (event: GameEvent, tools: Tools, run: Run) => {
  const show = shows[event.type] as
    ((event: GameEvent, tools: Tools, run: Run) => void) | undefined
  show?.(event, tools, run)
}
