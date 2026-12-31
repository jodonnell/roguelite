import { type Piece, setState } from "./piece"

/*
 * What a family has put into the small house. In the next castle it stands about in some
 * hall, and is as large as it would be if the house were the castle.
 */

export const BUTTON = { width: 230, height: 44 }
export const COIN = { width: 190, height: 200 }
export const CAKE = { width: 220, height: 170 }
export const DOOR = { width: 128, height: 216 }

/** Wears it down by a blow. Tells whether there was still something of it. */
export const wear = (piece: Piece, blows: number, height: number) => {
  if (piece.state === "gone") return false
  const at = { x: piece.x, y: piece.y - height * 0.7 }
  if (piece.hits >= blows) setState(piece, "gone")
  return at
}
