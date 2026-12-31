import { type Box, boxOf, overlaps } from "@/src/sim/body"
import { CELL, isStoneAt } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import { spillCake, spillGold } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"
import {
  type FurnitureKind,
  NOWHERE,
  type Piece,
  setState,
  tell,
} from "./piece"

/** It hangs a little over the floor, on which its home is. */
export const POT = { half: 4 * CELL, high: 6 * CELL, low: 1.1 * CELL }
const RIM = 1.5 * CELL
export const WAVE = { half: 1.3 * CELL, high: 1.7 * CELL }
const TIP_STEPS = 34
const WAVE_SPEED = 14
const FILL_STEPS = 170
const TILT = 1.15
const DAMAGE = 40
const GOLD = 12

const isTilted = ({ state }: Piece) => state === "tips" || state === "pours"

const pour = (piece: Piece, run: Run) => {
  setState(piece, "pours")
  piece.x = piece.homeX + piece.vx * POT.half
  const at = { x: piece.x, y: piece.homeY - POT.high / 2 }
  tell(run, piece, "pours", at)
  if (piece.spin > 0) return
  piece.spin = 1
  spillGold(run, GOLD, at.x, at.y)
  spillCake(run, at.x, at.y)
}

const roll = (piece: Piece, run: Run) => {
  const { homeY, vx } = piece
  const room = run.rooms[run.at]
  const front = piece.x + vx * (WAVE.half + WAVE_SPEED)
  const isOut = front < 0 || front > room.grid[0].length * CELL
  if (isOut || isStoneAt(room.grid, front, homeY - CELL / 2)) {
    tell(run, piece, "splashes", { x: front, y: homeY - CELL / 2 })
    setState(piece, "fills")
    return
  }
  piece.x += vx * WAVE_SPEED
  const wave: Box = {
    left: piece.x - WAVE.half,
    right: piece.x + WAVE.half,
    top: homeY - WAVE.high,
    bottom: homeY,
  }
  for (const foe of room.foes) {
    if (foe.stunSteps > 0 || !overlaps(wave, boxOf(foe))) continue
    hurtFoe(run, foe, DAMAGE, vx > 0 ? 1 : -1)
  }
}

const boxes = ({ homeX, homeY }: Piece): Box[] => [
  {
    left: homeX - POT.half,
    right: homeX + POT.half,
    top: homeY - POT.high,
    bottom: homeY - POT.low,
  },
]

/**
 * Soup that has been on the fire for a hundred years. A blow tips it, and a wave of it
 * runs along the floor. `x` is where the wave is, `vx` which way it goes, `turn` how
 * far the cauldron is tipped, and `spin` whether it was emptied before.
 */
export const cauldron: FurnitureKind = {
  ledges(piece) {
    const { homeX, homeY, x } = piece
    const y = homeY - POT.high
    const rims = [-1, 1].map((side) =>
      isTilted(piece)
        ? NOWHERE
        : {
            left: homeX + side * (POT.half - RIM / 2) - RIM / 2,
            right: homeX + side * (POT.half - RIM / 2) + RIM / 2,
            y,
          },
    )
    const crest = {
      left: x - WAVE.half,
      right: x + WAVE.half,
      y: homeY - WAVE.high,
    }
    return [...rims, piece.state === "pours" ? crest : NOWHERE]
  },
  boxes,
  asks: (piece) => (piece.state === "" ? boxes(piece) : []),
  struck(piece, run, direction) {
    if (piece.state !== "") return
    setState(piece, "tips")
    piece.vx = direction
    tell(run, piece, "tips", { x: piece.homeX, y: piece.homeY - POT.high })
  },
  step(piece, run) {
    const { state, steps, vx } = piece
    if (state === "tips") {
      const part = Math.min(1, steps / TIP_STEPS)
      piece.turn = vx * TILT * part * part
      if (part === 1) pour(piece, run)
    } else if (state === "pours") roll(piece, run)
    else if (state === "fills") {
      piece.turn = vx * TILT * Math.max(0, 1 - steps / 60) ** 2
      if (steps < FILL_STEPS) return
      piece.x = piece.homeX
      piece.turn = 0
      setState(piece, "")
    }
  },
}
