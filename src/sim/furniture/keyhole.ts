import { boxAround, secretOf, solve } from "@/src/sim/secrets/secret"
import { type FurnitureKind, KEEPS_QUIET, setState, tell } from "./piece"

/** A little door in the wall, whose foot is this high over the floor. */
export const KEYHOLE = { width: 84, height: 116, high: 50 }
const OPENS_WITHIN = 110

/** It has a keyhole of an odd shape, and one key that fits. */
export const keyhole: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: (piece) =>
    piece.state === ""
      ? [
          boxAround(
            { x: piece.x, y: piece.y - KEYHOLE.high },
            KEYHOLE.width / 2,
            KEYHOLE.height,
          ),
        ]
      : [],
  struck: (piece, run) =>
    tell(run, piece, "rattles", { x: piece.x, y: piece.y - CENTER }),
  step(piece, run) {
    const { hero, secrets } = run
    if (piece.state !== "" || secrets.key === null) return
    const laid = secretOf(run, piece)
    if (!laid || secrets.laid[secrets.key] !== laid) return
    const away = Math.hypot(hero.x - piece.x, hero.y - piece.y)
    if (away > OPENS_WITHIN) return
    setState(piece, "open")
    secrets.key = null
    tell(run, piece, "opens", { x: piece.x, y: piece.y - CENTER })
    solve(run, laid)
  },
}

const CENTER = KEYHOLE.high + KEYHOLE.height / 2
