import { cosOf, sinOf } from "@/src/sim/angles"
import { smooth } from "@/src/sim/between"
import { type Box, boxOf, overlaps } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

export const BEDS = 3
/** From the hub to where one lies. */
export const WHEEL_REACH = 6 * CELL
export const BED_WIDTH = 5 * CELL
/** A bed is so deep, and its ends stand up so high. */
export const BED_DEPTH = 0.8 * CELL
export const BED_END = { wide: 0.9 * CELL, high: 1.1 * CELL }
export const HUB_WIDTH = 4 * CELL
const TURN_STEPS = 78
const STEP = (Math.PI * 2) / BEDS
const DAMAGE = 40

/** The middle of each bed, where one stands on it. */
export const bedsOf = ({ homeX, homeY }: Piece, turn: number) =>
  Array.from({ length: BEDS }, (_, i) => {
    const way = turn + i * STEP
    return {
      x: homeX + sinOf(way) * WHEEL_REACH,
      y: homeY - cosOf(way) * WHEEL_REACH,
    }
  })

const boxes = (piece: Piece): Box[] => {
  const { homeX, homeY } = piece
  const ends = bedsOf(piece, piece.turn).flatMap(({ x, y }): Box[] => {
    const [left, right] = [x - BED_WIDTH / 2, x + BED_WIDTH / 2]
    const span = { top: y - BED_END.high, bottom: y + BED_DEPTH }
    return [
      { left, right: left + BED_END.wide, ...span },
      { left: right - BED_END.wide, right, ...span },
    ]
  })
  const hub = { top: homeY, bottom: homeY + CELL }
  return [...ends, { left: homeX - CELL, right: homeX + CELL, ...hub }]
}

/**
 * The beds of three sisters on a mill wheel. A blow to the end of a bed or to the hub
 * turns it by one bed. `spin` is where it goes to, and `vx` which way.
 */
export const bedWheel: FurnitureKind = {
  ledges(piece) {
    const { homeX, homeY } = piece
    return [
      ...bedsOf(piece, piece.turn).map(({ x, y }) => ({
        left: x - BED_WIDTH / 2,
        right: x + BED_WIDTH / 2,
        y,
      })),
      { left: homeX - HUB_WIDTH / 2, right: homeX + HUB_WIDTH / 2, y: homeY },
    ]
  },
  boxes,
  asks: (piece) => (piece.state === "" ? boxes(piece) : []),
  struck(piece, run, direction) {
    if (piece.state !== "") return
    setState(piece, "turns")
    piece.vx = direction
    piece.spin = piece.turn + direction * STEP
    tell(run, piece, "turns")
  },
  step(piece, run) {
    if (piece.state !== "turns") return
    const part = Math.min(1, piece.steps / TURN_STEPS)
    piece.turn = piece.spin - piece.vx * STEP * (1 - smooth(part))
    for (const { x, y } of bedsOf(piece, piece.turn)) {
      const bed: Box = {
        left: x - BED_WIDTH / 2,
        right: x + BED_WIDTH / 2,
        top: y - CELL / 2,
        bottom: y + BED_DEPTH,
      }
      for (const foe of run.rooms[run.at].foes) {
        if (foe.stunSteps > 0 || !overlaps(bed, boxOf(foe))) continue
        hurtFoe(run, foe, DAMAGE, foe.x < x ? -1 : 1)
      }
    }
    if (part < 1) return
    setState(piece, "")
    tell(run, piece, "stops")
  },
}
