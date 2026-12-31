import type { Foe } from "@/src/sim/foes/foe"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { type FurnitureKind, setState, tell } from "./piece"

/** It lets the hero look around first, and then one sees it come. */
const WAITS = 40
export const WISH_FALLS = 44
/** As strong as so many blows. */
const WISHED = 2.5

/** The strongest that it can do something about. A lord is none of its business. */
const chooseFoe = ({ rooms, at }: Run): Foe | undefined =>
  rooms[at].foes
    .filter(({ kind }) => !kindOf(kind).isBoss)
    .toSorted((a, b) => b.health - a.health)[0]

/** The star that was caught. In each room it falls once, on one foe: `length` is which. */
export const wishStar: FurnitureKind = {
  step(piece, run) {
    if (piece.state === "gone") return
    if (piece.state === "") {
      if (piece.steps < WAITS) return
      const foe = chooseFoe(run)
      if (!foe) return
      piece.length = foe.id
      setState(piece, "falls")
      piece.x = foe.x
      piece.y = foe.y - foe.height / 2
      tell(run, piece, "falls")
    }
    const foe = run.rooms[run.at].foes.find(({ id }) => id === piece.length)
    if (foe) Object.assign(piece, { x: foe.x, y: foe.y - foe.height / 2 })
    if (piece.steps < WISH_FALLS) return
    setState(piece, "gone")
    tell(run, piece, "lands")
    if (foe) hurtFoe(run, foe, run.stats.damage * WISHED, 1)
  },
}
