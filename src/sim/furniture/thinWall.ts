import { boxOf, overlaps } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { digOut, openWay } from "@/src/sim/secrets/open"
import { secretOf, solve } from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import {
  type FurnitureKind,
  KEEPS_QUIET,
  type Piece,
  setState,
  tell,
} from "./piece"

/** How high all walls are that give way, in cells. */
export const WALL_HIGH = 3
/** So many blows are as good as one dash. */
const BLOWS = 3
/** How far it can be struck before its face, and how near a dash has to come. */
const BEFORE = 24
const TOUCHES = 6

/** Where it can be met. `vx` is the way in: 1 is to the right. */
const faceBox = ({ x, y, vx }: Piece, before: number) => ({
  left: x - (vx > 0 ? before : 0),
  right: x + (vx > 0 ? 0 : before),
  top: y - WALL_HIGH * CELL,
  bottom: y,
})

/** Lets it give way, by what it is a part of. */
const open = (piece: Piece, run: Run) => {
  if (piece.state === "open") return
  setState(piece, "open")
  tell(run, piece, "breaks", { x: piece.x, y: piece.y - CELL })
  const laid = secretOf(run, piece)
  if (!laid) return
  if (laid.way) {
    openWay(run, laid)
    const mate = run.rooms[laid.way.to].pieces.find(
      ({ id }) => id === laid.way?.mate,
    )
    if (mate) setState(mate, "open")
  } else {
    digOut(run.rooms[run.at], {
      column: Math.round(piece.x / CELL) - (piece.vx > 0 ? 0 : piece.length),
      row: Math.round(piece.y / CELL) - WALL_HIGH,
      wide: piece.length,
      high: WALL_HIGH,
    })
  }
  solve(run, laid)
}

/**
 * A wall that is no thicker than its glass. A dash goes right through it, a
 * plunge breaks it, and a few blows do as well. Behind it is a hollow, or a way that was walled up.
 */
const wall: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: (piece) => (piece.state === "" ? [faceBox(piece, BEFORE)] : []),
  struck(piece, run) {
    const isPlunge = run.hero.move === "plunge"
    if (isPlunge || piece.hits >= BLOWS) open(piece, run)
    else tell(run, piece, "cracks", { x: piece.x, y: piece.y - CELL })
  },
  step(piece, run) {
    const { hero } = run
    if (piece.state !== "" || hero.move !== "dash") return
    if (hero.facing !== piece.vx) return
    if (overlaps(boxOf(hero), faceBox(piece, TOUCHES))) open(piece, run)
  },
}

export const thinWall = wall
/** A door that was walled up, through which it still draws. */
export const sealedDoor = wall
/** And one behind which there is light. */
export const litDoor = wall
/** The other side of such a door. It gives way with it. */
export const farDoor: FurnitureKind = {}
