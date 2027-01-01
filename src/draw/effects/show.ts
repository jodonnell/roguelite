import type { PointData } from "pixi.js"
import type { Comfort } from "@/src/session/comfort"
import type { GameEvent } from "@/src/sim/events"
import type { Foe } from "@/src/sim/foes/foe"
import type { Prop } from "@/src/sim/props"
import type { Run } from "@/src/sim/state"
import type { Corner } from "../hud/clear"
import type { createMarks } from "../marks/view"
import type { createNumbers } from "../sparks/numbers"
import type { Sparks } from "../sparks/sparks"
import type { createWrecks } from "../sparks/wrecks"
import type { createCrowns } from "../moments/crowns"
import type { createPops } from "./pops"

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
    /** What blows leave in the glass of whom they hit. */
    marks: Pick<ReturnType<typeof createMarks>, "show">
    numbers: Numbers
    say: Numbers["say"]
    /** Shakes the screen, but never more than so much. */
    shakeBy: (much: number) => void
    /** Shows something only after some steps. */
    after: (steps: number, show: () => void) => void
    /** What there was in the last step: whoever fell is missing in this one. */
    before: { foes: readonly Foe[]; props: readonly Prop[] }
    /** The corner of the part of the room that is seen. */
    corner: () => Corner
    comfort: Pick<Comfort, "numbers">
    pops: ReturnType<typeof createPops>
    /** The crowns of champions that have fallen. */
    crowns: Pick<ReturnType<typeof createCrowns>, "throwUp">
    /** The middle of the window of this room, once that is known. */
    window: () => PointData | null
    celebrate: (finale: Finale) => void
    /** Takes away all that is still to be seen of what happened before. */
    clear: () => void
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
