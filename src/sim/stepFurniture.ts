import type { Box } from "./body"
import { overlaps } from "./body"
import { furniture, type FurnitureName } from "./furniture"
import {
  type FurnitureKind,
  holdPiece,
  type Ledge,
  type Piece,
} from "./furniture/piece"
import { stand } from "./hero"
import type { Run } from "./state"

const furnitureOf = (kind: FurnitureName): FurnitureKind => furniture[kind]

/** A foot is on a ledge if it is no further from it than this. */
const TINY = 0.5

type Held = Ledge & Readonly<{ piece: Piece }>

const ledgesOf = (run: Run): Held[] =>
  run.rooms[run.at].pieces.flatMap((piece) =>
    (furnitureOf(piece.kind).ledges?.(piece, run) ?? []).map((ledge) => ({
      ...ledge,
      piece,
    })),
  )

const isOver = ({ hero }: Run, { left, right }: Ledge) =>
  hero.x + hero.width / 2 > left && hero.x - hero.width / 2 < right

/**
 * Lets the furniture of the room do what it does. Whoever stands on some of it goes
 * along: this tells how far.
 */
export const stepFurniture = (run: Run): { x: number; y: number } => {
  const { hero } = run
  const before = ledgesOf(run)
  const on = before.findIndex(
    (ledge) =>
      hero.isGrounded &&
      Math.abs(ledge.y - hero.y) < TINY &&
      isOver(run, ledge),
  )
  for (const piece of run.rooms[run.at].pieces) {
    holdPiece(piece)
    piece.steps += 1
    furnitureOf(piece.kind).step?.(piece, run)
  }
  if (on < 0 || !hero.isGrounded) return { x: 0, y: 0 }
  const now = ledgesOf(run)[on]
  const ride = { x: now.left - before[on].left, y: now.y - hero.y }
  hero.x += ride.x
  hero.y += ride.y
  return ride
}

/** Holds a hero that has come down on a ledge in this step. */
export const holdOnLedges = (
  run: Run,
  wasGrounded: boolean,
  ride: Readonly<{ x: number; y: number }>,
) => {
  const { hero, stats, events } = run
  const under = ledgesOf(run)
    .filter(
      (ledge) =>
        hero.vy >= 0 &&
        hero.wasY <= ledge.y + TINY &&
        hero.y >= ledge.y &&
        isOver(run, ledge),
    )
    .sort((a, b) => a.y - b.y)[0]
  if (under) {
    hero.y = under.y
    hero.vy = 0
    hero.isGrounded = true
    if (!wasGrounded) furnitureOf(under.piece.kind).landed?.(under.piece, run)
    stand(hero, stats, wasGrounded, events)
  }
  // It is seen to go along all the way.
  hero.wasX -= ride.x
  hero.wasY -= ride.y
}

/** Strikes the pieces that a blow meets, each only once. Tells whether any was. */
export const strikeFurniture = (
  run: Run,
  box: Box,
  /** What this blow has hit already, which is added to. */
  hit: number[],
): boolean => {
  const { hero } = run
  const met = run.rooms[run.at].pieces.filter((piece) => {
    const { struck, boxes } = furnitureOf(piece.kind)
    return (
      struck &&
      !hit.includes(piece.id) &&
      boxes?.(piece, run).some((other) => overlaps(box, other))
    )
  })
  for (const piece of met) {
    hit.push(piece.id)
    piece.hits += 1
    furnitureOf(piece.kind).struck?.(piece, run, hero.facing)
  }
  return met.length > 0
}
