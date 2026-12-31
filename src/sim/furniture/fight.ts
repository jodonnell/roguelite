import { type Box, type Direction, overlaps } from "@/src/sim/body"
import { isAtTrick } from "@/src/sim/champions/champion"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL } from "@/src/sim/grid"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { boxesOf } from "@/src/sim/stepFoes"
import { type Piece, setState, tell } from "./piece"

/*
 * What helps in a fight, for whoever lures foes to it: a gong, an iron and a ram. A
 * blow sets it off, or the strike of a foe that goes through it. It is ready (""),
 * then it "warns", then it "acts", and then it is "spent" until it is ready again.
 */

/** It is spent for so long. */
export const READY_AFTER = 540
/** What fells any common foe. */
export const FELLS = 60
/** A foe that strikes or is thrown sets it off if it is as fast as this. */
const FAST = 4
/** They are thrown further than by a blow. */
const PUSH = 1.7
/** All stands still for so long as it lands, which is as long as when a foe falls. */
const FREEZE = 10

/** How far it is on its way to be ready again, from 0 to 1. */
export const readyPart = ({ state, steps }: Piece): number => {
  if (state === "") return 1
  return state === "spent" ? Math.min(1, steps / READY_AFTER) : 0
}

export const begin = (piece: Piece, run: Run) => {
  if (piece.state !== "") return
  piece.met = []
  setState(piece, "warns")
  tell(run, piece, "warns")
}

/** The foe that strikes through it now, or was thrown into it, if there is one. */
export const strikerAt = (run: Run, box: Box): Foe | undefined =>
  run.rooms[run.at].foes.find(
    (foe) =>
      (foe.mood === "strike" || foe.stunSteps > 0) &&
      Math.hypot(foe.vx, foe.vy) > FAST &&
      boxesOf(foe).some((other) => overlaps(box, other)),
  )

/** It has done what it does. */
export const spend = (piece: Piece, run: Run) => {
  setState(piece, "spent")
  run.freeze = Math.max(run.freeze, FREEZE)
}

/** Counts how long it is spent. Tells whether it still is. */
export const isResting = (piece: Piece, run: Run): boolean => {
  if (piece.state !== "spent") return false
  if (piece.steps < READY_AFTER) return true
  setState(piece, "")
  run.events.push({ type: "readied", x: piece.homeX, y: piece.homeY - CELL })
  return false
}

/** Hits a foe, once each time that it is set off. No shield helps against it. */
export const crush = (
  piece: Piece,
  run: Run,
  foe: Foe,
  damage: number,
  direction: Direction,
) => {
  if (piece.met.includes(foe.id) || foe.safeSteps > 0) return
  piece.met.push(foe.id)
  const { health, x, y, height } = foe
  hurtFoe(run, foe, damage, direction, { push: PUSH, isMighty: true })
  const harm = health - Math.max(0, foe.health)
  const at = { x, y: y - height / 2 }
  run.events.push({ type: "crushed", ...at, foe: foe.id, harm, direction })
}

/** Has a foe see stars, unless it is a champion at its trick. */
export const stagger = (foe: Foe, stunSteps: number, dazedSteps = 0) => {
  if (isAtTrick(foe)) return
  foe.stunSteps = Math.max(foe.stunSteps, stunSteps)
  foe.dazedSteps = Math.max(foe.dazedSteps, dazedSteps)
}

/**
 * Hits each foe that is in this box now, once each time that the piece was set off. It is
 * a knock and no more: what `crush` does is for what one has to lure foes to.
 */
export const bowlOver = (
  piece: Piece,
  run: Run,
  box: Box,
  damage: number,
  directionOf: (foe: Foe) => Direction,
): Foe[] => {
  const hit = run.rooms[run.at].foes.filter(
    (foe) =>
      !piece.met.includes(foe.id) &&
      foe.safeSteps === 0 &&
      boxesOf(foe).some((other) => overlaps(box, other)),
  )
  for (const foe of hit) {
    piece.met.push(foe.id)
    hurtFoe(run, foe, damage, directionOf(foe))
  }
  return hit
}
