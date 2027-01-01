import { type Box, boxOf, overlaps } from "@/src/sim/body"
import { CELL, cellAt } from "@/src/sim/grid"
import { hurtFoe, hurtHero } from "@/src/sim/hurt"
import { writeLine } from "./goodLine"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

export const NIB_WIDTH = 1.2 * CELL
export const NIB_HEIGHT = 1.7 * CELL
/** How wide a drop is once it is full. */
export const DROP = 0.9 * CELL
const WAITS_STEPS = 130
const SWELL_STEPS = 70
/** A blow shakes one loose, which is nearly full at once. */
const SHAKEN_FROM = 40
const GRAVITY = 0.7
const MOST_SPEED = 20
const FOE_DAMAGE = 22
const HERO_DAMAGE = 10

/** What `length` is while the drop that comes is one that somebody has knocked loose. */
const IS_KNOCKED = 2

/** How full the drop is, from 0 to 1. */
export const fullness = ({ state, steps }: Piece) => {
  if (state === "swells") return Math.min(1, steps / SWELL_STEPS)
  return state === "falls" ? 1 : 0
}

const dropBox = ({ x, y }: Piece): Box => ({
  left: x - DROP / 2,
  right: x + DROP / 2,
  top: y - DROP,
  bottom: y,
})

/**
 * The nib of a pen that nobody put away. Drops swell at its tip and fall, on whoever
 * is below. While one falls, the piece is where that is.
 */
export const inkNib: FurnitureKind = {
  boxes: ({ homeX, homeY }) => [
    {
      left: homeX - NIB_WIDTH / 2,
      right: homeX + NIB_WIDTH / 2,
      top: homeY - NIB_HEIGHT,
      bottom: homeY,
    },
  ],
  struck(piece, run, direction) {
    piece.spin = direction * 0.04
    tell(run, piece, "taps")
    if (piece.state === "falls") return
    if (piece.state !== "swells") setState(piece, "swells")
    piece.steps = Math.max(piece.steps, SHAKEN_FROM)
    piece.length = IS_KNOCKED
  },
  step(piece, run) {
    piece.spin = (piece.spin - piece.turn * 0.05) * 0.95
    piece.turn += piece.spin
    if (piece.state === "") {
      if (piece.steps >= WAITS_STEPS) setState(piece, "swells")
      return
    }
    if (piece.state === "swells") {
      if (piece.steps < SWELL_STEPS) return
      setState(piece, "falls")
      piece.vy = 0
      tell(run, piece, "drips")
      return
    }
    const { grid, foes } = run.rooms[run.at]
    piece.vy = Math.min(MOST_SPEED, piece.vy + GRAVITY)
    piece.y += piece.vy
    const drop = dropBox(piece)
    const foe = foes.find((one) => overlaps(drop, boxOf(one)))
    const isOnHero = overlaps(drop, boxOf(run.hero))
    if (foe) hurtFoe(run, foe, FOE_DAMAGE, foe.x < piece.x ? -1 : 1)
    if (isOnHero) hurtHero(run, HERO_DAMAGE, piece.x, { piece: piece.kind })
    const under = cellAt(
      grid,
      Math.floor(piece.x / CELL),
      Math.floor(piece.y / CELL),
    )
    if (!foe && !isOnHero && under !== "solid") return
    tell(run, piece, "splashes")
    if (!foe && !isOnHero && piece.length === IS_KNOCKED) writeLine(piece, run)
    piece.length = 1
    setState(piece, "")
    piece.y = piece.homeY
    piece.wasY = piece.homeY
  },
}
