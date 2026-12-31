import type { GameEvent } from "@/src/sim/events"
import type { Run } from "@/src/sim/state"
import type { createNumbers } from "../sparks/numbers"
import type { Sparks } from "../sparks/sparks"

/** All that an event can be shown with. */
export type Tools = Omit<
  Sparks,
  "behind" | "front" | "step" | "draw" | "clear"
> &
  Readonly<{
    say: ReturnType<typeof createNumbers>["say"]
    /** Shakes the screen, but never more than so much. */
    shakeBy: (much: number) => void
    /** Shows something only after some steps. */
    after: (steps: number, show: () => void) => void
  }>

type EventName = GameEvent["type"]

/** How each event is shown. */
export type Shows = Readonly<{
  [Name in EventName]: (
    event: GameEvent & { type: Name },
    tools: Tools,
    run: Run,
  ) => void
}>
