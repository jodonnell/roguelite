import { goTo } from "@/src/sim/hidden/goIn"
import type { Run } from "@/src/sim/state"
import { type FurnitureKind, tell } from "./piece"

export const OSBERTS = { width: 120, height: 200 }
const OPENS_STEPS = 34

/** The room before the last one: he has had a long time to dig. */
export const lastRoomBefore = ({ castle }: Run) =>
  castle.rooms[castle.boss].exits[0].to

/** His other door. Who holds up before it comes out next to the end of the castle. */
export const osbertsDoor: FurnitureKind = {
  step(piece, run) {
    const { hero, hidden } = run
    const isAsked =
      hero.held.up &&
      hero.isGrounded &&
      hero.move === "free" &&
      Math.abs(hero.x - piece.x) < OSBERTS.width / 2 &&
      Math.abs(hero.y - piece.y) < 2
    if (isAsked && piece.turn === 0) tell(run, piece, "opens")
    const by = (isAsked ? 1 : -1) / OPENS_STEPS
    piece.turn = Math.max(0, Math.min(1, piece.turn + by))
    if (piece.turn >= 1 && !hidden.going) goTo(run, lastRoomBefore(run))
  },
}

/** Osbert himself. He looks at whoever is there, and can't believe it. */
export const osbert: FurnitureKind = {
  step(piece, run) {
    piece.vx = run.hero.x < piece.x ? -1 : 1
    if (piece.steps === 40) tell(run, piece, "greets")
  },
}
