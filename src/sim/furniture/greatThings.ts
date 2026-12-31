import { goIn } from "@/src/sim/hidden/goIn"
import { spillCake, spillGold } from "@/src/sim/loot"
import { boxAround } from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import {
  type FurnitureKind,
  type Ledge,
  type Piece,
  setState,
  tell,
} from "./piece"

/*
 * What a family has put into the small house. In the next castle it stands about in some
 * hall, and is as large as it would be if the house were the castle.
 */

export const BUTTON = { width: 230, height: 44, up: 6 }
export const COIN = { width: 190, height: 200 }
export const CAKE = { width: 220, height: 170 }
export const DOOR = { width: 128, height: 216 }

const topOf = (
  { x, y }: Piece,
  { width, height }: typeof COIN,
  by = 0,
): Ledge => ({ left: x - width / 2, right: x + width / 2, y: y - height + by })

/** It does nothing at all, but to wonder about. It rings when one lands on it. */
export const greatButton: FurnitureKind = {
  ledges: (piece) => [topOf(piece, BUTTON)],
  landed(piece, run) {
    piece.trembles = 26
    tell(run, piece, "rings", run.hero)
  },
}

/** What each blow at the coin and at the cake brings, and how many they take. */
const BLOWS = 5
const GOLD = 11
const SLICES = 3

/** Wears it down by a blow. Tells whether there was still something of it. */
const wear = (piece: Piece, run: Run, blows: number, height: number) => {
  if (piece.state === "gone") return false
  const at = { x: piece.x, y: piece.y - height * 0.7 }
  tell(run, piece, "gives", at)
  if (piece.hits >= blows) setState(piece, "gone")
  return at
}

export const greatCoin: FurnitureKind = {
  boxes: (piece) =>
    piece.state === "gone"
      ? []
      : [boxAround(piece, COIN.width / 2, COIN.height)],
  struck(piece, run) {
    const at = wear(piece, run, BLOWS, COIN.height)
    if (at) spillGold(run, GOLD, at.x, at.y)
  },
}

export const greatCake: FurnitureKind = {
  boxes: (piece) =>
    piece.state === "gone"
      ? []
      : [boxAround(piece, CAKE.width / 2, CAKE.height)],
  struck(piece, run) {
    const at = wear(piece, run, SLICES, CAKE.height)
    if (at) spillCake(run, at.x, at.y)
  },
}

/** For so many steps up has to be held. */
const OPENS_STEPS = 30

/** A door that stands in the middle of a room, without a wall. `turn` is how far it is open. */
export const greatDoor: FurnitureKind = {
  step(piece, run) {
    const { hero, hidden } = run
    const isAsked =
      hero.held.up &&
      hero.isGrounded &&
      hero.move === "free" &&
      Math.abs(hero.x - piece.x) < DOOR.width / 2 &&
      Math.abs(hero.y - piece.y) < 2
    const by = isAsked ? 1 / OPENS_STEPS : -1 / OPENS_STEPS
    if (isAsked && piece.turn === 0) tell(run, piece, "opens")
    piece.turn = Math.max(0, Math.min(1, piece.turn + by))
    if (piece.turn < 1 || hidden.going) return
    goIn(piece, run)
    if (!hidden.going || !hidden.lore || hidden.lore.hasSmallDoor) return
    hidden.lore.hasSmallDoor = true
    tell(run, piece, "solved")
  },
}
