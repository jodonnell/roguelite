import type { Box } from "./body"
import { isClear, overlaps } from "./body"
import { CELL } from "./grid"
import { allFurniture, type FurnitureName } from "./furniture"
import {
  type FurnitureKind,
  holdPiece,
  type Ledge,
  type Piece,
} from "./furniture/piece"
import { PLUNGE_SPEED, stand } from "./hero"
import type { Run } from "./state"
import { smash } from "./tricks/china"

const furnitureOf = (kind: FurnitureName): FurnitureKind => allFurniture()[kind]

/** A foot is on a ledge if it is no further from it than this. */
const TINY = 0.5
/** A blow that misses by less than this was meant for it. */
const NEAR = 0.9 * CELL
const HIT_TREMBLES = 26
const MISS_TREMBLES = 16

type Held = Ledge & Readonly<{ piece: Piece; which: number }>

/**
 * All that can be stood on in the room, where it is now. Bots ask for this in all that
 * they imagine, so it is a plain loop.
 */
export const ledgesOf = (run: Run): Held[] => {
  const all: Held[] = []
  for (const piece of run.rooms[run.at].pieces) {
    const ledges = furnitureOf(piece.kind).ledges?.(piece, run) ?? []
    for (const [which, { left, right, y }] of ledges.entries()) {
      all.push({ left, right, y, piece, which })
    }
  }
  return all
}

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
  // In the air it stands on none.
  const before = hero.isGrounded ? ledgesOf(run) : []
  const on = before.findIndex(
    (ledge) => Math.abs(ledge.y - hero.y) < TINY && isOver(run, ledge),
  )
  for (const piece of run.rooms[run.at].pieces) {
    holdPiece(piece)
    piece.steps += 1
    piece.trembles = Math.max(0, piece.trembles - 1)
    furnitureOf(piece.kind).step?.(piece, run)
  }
  if (on < 0 || !hero.isGrounded) return { x: 0, y: 0 }
  const now = ledgesOf(run)[on]
  // It has given way.
  if (Math.abs(now.y - hero.y) > CELL) return { x: 0, y: 0 }
  const [aside, up] = [now.left - before[on].left, now.y - hero.y]
  // It may go into stone, but the hero stays out of that.
  const { grid } = run.rooms[run.at]
  const ways = [
    { x: aside, y: up },
    { x: 0, y: up },
    { x: aside, y: 0 },
  ]
  const ride = ways.find(({ x, y }) =>
    isClear({ ...hero, x: hero.x + x, y: hero.y + y }, grid),
  ) ?? { x: 0, y: 0 }
  hero.x += ride.x
  hero.y += ride.y
  return ride
}

/**
 * Holds a hero that has come down on a ledge in this step. Tells whether it was in
 * the air until then.
 */
export const holdOnLedges = (
  run: Run,
  wasGrounded: boolean,
  ride: Readonly<{ x: number; y: number }>,
  ledges?: readonly Held[],
): boolean => {
  const { hero, stats, events } = run
  const { grid } = run.rooms[run.at]
  // One that goes on up where the hero meets stone leaves it behind.
  const isLeftBehind = ({ piece, y }: Held) =>
    piece.y < piece.wasY && !isClear({ ...hero, y }, grid)
  // The floor may have caught it already.
  const isInAir = !hero.isGrounded
  // Whoever goes up passes them by.
  const under = (hero.vy < 0 ? [] : (ledges ?? ledgesOf(run)))
    .filter(
      (ledge) =>
        hero.wasY <= lowest(ledge) + TINY &&
        hero.y >= ledge.y &&
        isOver(run, ledge) &&
        !isLeftBehind(ledge),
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
  return !!under && isInAir && !wasGrounded
}

/** Where a piece asks for a blow or a jump now. That is nowhere once it is used up. */
export const askedOf = (piece: Piece, run: Run): readonly Box[] => {
  const { asks, boxes, struck } = furnitureOf(piece.kind)
  return (asks ?? (struck && boxes))?.(piece, run) ?? []
}

/** Tells where it was struck, or nearly was, and has it tremble. */
const knock = (run: Run, piece: Piece, blow: Box, at: Box, isHit: boolean) => {
  const within = (value: number, from: number, to: number) =>
    Math.max(from, Math.min(to, value))
  piece.trembles = isHit ? HIT_TREMBLES : MISS_TREMBLES
  run.events.push({
    type: "knock",
    x: within((blow.left + blow.right) / 2, at.left, at.right),
    y: within((blow.top + blow.bottom) / 2, at.top, at.bottom),
    id: piece.id,
    isHit,
  })
}

/** A blow right beside the part that was meant has it tremble, to say that it is this. */
const shakeNear = (run: Run, blow: Box) => {
  const near = {
    left: blow.left - NEAR,
    right: blow.right + NEAR,
    top: blow.top - NEAR,
    bottom: blow.bottom + NEAR,
  }
  for (const piece of run.rooms[run.at].pieces) {
    if (piece.trembles > 0 || !furnitureOf(piece.kind).struck) continue
    const part = askedOf(piece, run).find((other) => overlaps(near, other))
    if (part) knock(run, piece, blow, part, false)
  }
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
    const all = boxes?.(piece, run) ?? []
    const which = all.findIndex((other) => overlaps(box, other))
    if (which < 0) continue
    met.push(piece.id)
    piece.hits += 1
    knock(run, piece, box, all[which], true)
    struck(piece, run, run.hero.facing, which)
    const { left, right, top, bottom } = all[which]
    const middle = { x: (left + right) / 2, y: (top + bottom) / 2 }
    smash(run, run.stats.splinters, middle)
    hasStruck = true
  }
  if (met.length === 0) shakeNear(run, box)
  return hasStruck
}
