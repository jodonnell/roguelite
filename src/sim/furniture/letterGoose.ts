import { sinOf } from "@/src/sim/angles"
import { spillGold } from "@/src/sim/loot"
import { type FurnitureKind, setState, tell } from "./piece"

const NEAR = 190
const GOLD = 3
const RISE = 0.22
const MOST_SPEED = 13

/** A letter that nobody answered, folded into a goose. It is easily scared. */
export const letterGoose: FurnitureKind = {
  step(piece, run) {
    const { hero } = run
    const { state, x, y } = piece
    const isNear = Math.hypot(hero.x - x, hero.y - 60 - (y - 24)) < NEAR
    if (state === "" && isNear) {
      setState(piece, "flies")
      piece.vx = hero.x < x ? 2.2 : -2.2
      piece.vy = -3
      tell(run, piece, "honk")
      spillGold(run, GOLD, x, y - 30)
    }
    if (piece.state !== "flies") return
    piece.vy = Math.max(-MOST_SPEED, piece.vy - RISE)
    piece.x += piece.vx + sinOf(piece.steps / 9) * 1.6
    piece.y += piece.vy
    if (piece.y < -80) setState(piece, "gone")
  },
}
