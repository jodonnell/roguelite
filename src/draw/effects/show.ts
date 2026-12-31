import type { PointData } from "pixi.js"
import type { GameEvent } from "@/src/sim/events"
import type { Foe } from "@/src/sim/foes/foe"
import type { Prop } from "@/src/sim/props"
import type { Run } from "@/src/sim/state"
import type { createNumbers } from "../sparks/numbers"
import type { Sparks } from "../sparks/sparks"
import type { createWrecks } from "../sparks/wrecks"

/** Where the boss fell, and for how many steps it goes on. */
export type Finale = Readonly<{
  at: PointData
  colors: readonly string[]
  steps: number
}>

type Numbers = ReturnType<typeof createNumbers>

/** All that an event can be shown with. */
export type Tools = Omit<
  Sparks,
  "behind" | "front" | "step" | "draw" | "clear"
> &
  Readonly<{
    wrecks: ReturnType<typeof createWrecks>
    numbers: Numbers
    say: Numbers["say"]
    /** Shakes the screen, but never more than so much. */
    shakeBy: (much: number) => void
    /** Shows something only after some steps. */
    after: (steps: number, show: () => void) => void
    /** What there was in the last step: whoever fell is missing in this one. */
    before: { foes: readonly Foe[]; props: readonly Prop[] }
    celebrate: (finale: Finale) => void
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
