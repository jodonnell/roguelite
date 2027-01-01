import { goTo } from "@/src/sim/hidden/goIn"
import { asksIn } from "@/src/sim/hidden/gestures"
import type { Run } from "@/src/sim/state"
import { type FurnitureKind, tell, turnBy } from "./piece"

export const OSBERTS = { width: 120, height: 200 }
const OPENS_STEPS = 34

/** The room before the last one: he has had a long time to dig. */
export const lastRoomBefore = ({ castle }: Run) =>
  castle.rooms[castle.boss].exits[0].to

/** His other door. Who holds up before it comes out next to the lord of this part. */
export const osbertsDoor: FurnitureKind = {
  step(piece, run) {
    const { hidden } = run
    const isAsked = asksIn(run, piece, OSBERTS)
    if (isAsked && piece.turn === 0) tell(run, piece, "opens")
    const by = (isAsked ? 1 : -1) / OPENS_STEPS
    turnBy(piece, by)
    if (piece.turn >= 1 && !hidden.going) goTo(run, lastRoomBefore(run))
  },
}
