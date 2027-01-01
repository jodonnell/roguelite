import type { Box } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { spillGold } from "@/src/sim/loot"
import { isPeaceful } from "@/src/sim/secrets/secret"
import { begin, crush, isResting, spend, stagger } from "./fight"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

export const LITTLE_HOUSE = { width: 3.6 * CELL, height: 3.4 * CELL }
/** Its lamps go on from floor to floor, and then both houses shake. */
export const LAMP_STEPS = 9
export const LITTLE_FLOORS = 4
const WARN_STEPS = LAMP_STEPS * LITTLE_FLOORS
const DAMAGE = 6
const STUN_STEPS = 16
const DAZED_STEPS = 110
/** What somebody kept under the roof of the large one, and how far over the hero it falls. */
const KEPT = 45
const FALLS_FROM = 2.4 * CELL

const boxOf = ({ x, y }: Piece): Box => ({
  left: x - LITTLE_HOUSE.width / 2,
  right: x + LITTLE_HOUSE.width / 2,
  top: y - LITTLE_HOUSE.height,
  bottom: y,
})

/**
 * The house that the large one is a copy of, or the other way round. Who shakes it shakes
 * both, and all foes that stand in there see stars, on whichever floor they are.
 *
 * `spin` tells whether it has let go of what was kept under the roof.
 */
export const littleHouse: FurnitureKind = {
  boxes: (piece) => (piece.state === "" ? [boxOf(piece)] : []),
  struck: begin,
  step(piece, run) {
    if (isResting(piece, run)) return
    if (piece.state !== "warns" || piece.steps < WARN_STEPS) return
    setState(piece, "acts")
    const isQuiet = isPeaceful(run)
    const { foes } = run.rooms[run.at]
    for (const foe of foes.filter(({ isGrounded }) => isGrounded)) {
      crush(piece, run, foe, DAMAGE, foe.x < piece.x ? -1 : 1)
      stagger(foe, STUN_STEPS, DAZED_STEPS)
    }
    tell(run, piece, "shakes", { x: piece.x, y: piece.y - CELL })
    if (isQuiet && piece.spin === 0) {
      piece.spin = 1
      spillGold(run, KEPT, run.hero.x, run.hero.y - FALLS_FROM)
    }
    spend(piece, run)
  },
}
