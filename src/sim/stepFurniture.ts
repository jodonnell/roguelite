import type { Box } from "./body"
import { overlaps } from "./body"
import { CELL, isStoneAt } from "./grid"
import { furniture, type FurnitureName } from "./furniture"
import {
  type FurnitureKind,
  holdPiece,
  type Ledge,
  type Piece,
} from "./furniture/piece"
import { PLUNGE_SPEED, stand } from "./hero"
import type { Run } from "./state"

const furnitureOf = (kind: FurnitureName): FurnitureKind => furniture[kind]

/** A foot is on a ledge if it is no further from it than this. */
const TINY = 0.5

type Held = Ledge & Readonly<{ piece: Piece; which: number }>

const ledgesOf = (run: Run): Held[] =>
  run.rooms[run.at].pieces.flatMap((piece) =>
    (furnitureOf(piece.kind).ledges?.(piece, run) ?? []).map(
      (ledge, which) => ({
        ...ledge,
        piece,
        which,
      }),
    ),
  )

/** How low it was a step ago or is now: one that rises takes up who is over it. */
const lowest = ({ y, piece }: Held) => y + Math.max(0, piece.wasY - piece.y)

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
  // It has given way.
  if (Math.abs(now.y - hero.y) > CELL) return { x: 0, y: 0 }
  const aside = now.left - before[on].left
  // It goes into a wall, but the hero stays out of that.
  const front = hero.x + aside + (Math.sign(aside) * hero.width) / 2
  const { grid } = run.rooms[run.at]
  const isBlocked = [hero.y - 1, hero.y - hero.height / 2].some((y) =>
    isStoneAt(grid, front, y),
  )
  const ride = { x: isBlocked ? 0 : aside, y: now.y - hero.y }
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
        hero.wasY <= lowest(ledge) + TINY &&
        hero.y >= ledge.y &&
        isOver(run, ledge),
    )
    .sort((a, b) => a.y - b.y)[0]
  if (under) {
    const speed = hero.move === "plunge" ? PLUNGE_SPEED : hero.vy
    hero.y = under.y
    hero.vy = 0
    hero.isGrounded = true
    stand(hero, stats, wasGrounded, events)
    if (!wasGrounded) {
      const { piece, which } = under
      furnitureOf(piece.kind).landed?.(piece, run, speed, which)
    }
  }
  // It is seen to go along all the way.
  hero.wasX -= ride.x
  hero.wasY -= ride.y
}

/** Strikes the pieces that a blow meets, each only once. Tells whether any was. */
export const strikeFurniture = (
  run: Run,
  box: Box,
  met: number[] = run.hero.struck,
): boolean => {
  let hasStruck = false
  for (const piece of run.rooms[run.at].pieces) {
    const { struck, boxes } = furnitureOf(piece.kind)
    if (!struck || met.includes(piece.id)) continue
    const which =
      boxes?.(piece, run).findIndex((other) => overlaps(box, other)) ?? -1
    if (which < 0) continue
    met.push(piece.id)
    piece.hits += 1
    struck(piece, run, run.hero.facing, which)
    hasStruck = true
  }
  return hasStruck
}
