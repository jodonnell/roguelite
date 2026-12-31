import { boxOf, overlaps } from "@/src/sim/body"
import { giveWards } from "@/src/sim/folk/boons"
import { CELL } from "@/src/sim/grid"
import { rooms as templates } from "@/src/sim/rooms"
import { answerHigh } from "@/src/sim/secrets/high/lore"
import { isPeaceful, put } from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import { type FurnitureKind, type Piece, setState, tell } from "./piece"

/** It twinkles for so long, falls for so long, and then the sky rests. */
export const TWINKLES = 60
export const STAR_FALLS = 62
const FALLS_EVERY = 230
/** Where it comes from and where it is gone, from the foot of its place. */
const STAR_FROM = { aside: -480, up: 540 }
const STAR_TO = { aside: 200, up: 178 }
/** How large the hands are that catch it. */
const CATCH = 34

/** Where it is after so many steps of its round. `vx` is the way that it falls. */
export const starAt = ({ homeX, homeY, vx }: Piece, steps: number) => {
  const part = Math.max(0, Math.min(1, (steps - TWINKLES) / STAR_FALLS))
  const mix = (from: number, to: number) => from + (to - from) * part
  return {
    x: homeX + vx * mix(STAR_FROM.aside, STAR_TO.aside),
    y: homeY - mix(STAR_FROM.up, STAR_TO.up),
  }
}
export const isFalling = (steps: number) =>
  steps >= TWINKLES && steps <= TWINKLES + STAR_FALLS

/** Has it wait in every room where there is still somebody to fall on. */
const goAhead = (run: Run): boolean => {
  const { castle, rooms, at } = run
  const ahead = rooms.flatMap(({ foes, isVisited }, room) => {
    const { kind } = templates[castle.rooms[room].template]
    const isIn = room === at || room === castle.boss || kind === "hidden"
    return isIn || isVisited || foes.length === 0 ? [] : [room]
  })
  const place = { x: 2 * CELL, y: 2 * CELL }
  for (const room of ahead) put({ run }, room, "wishStar", place)
  return ahead.length > 0
}

/**
 * A star that falls along the same way again and again. Whoever is up there in time has
 * it, and from then on it falls for that one.
 */
export const fallingStar: FurnitureKind = {
  step(piece, run) {
    if (piece.state === "caught") return
    if (!isPeaceful(run)) {
      piece.steps = 0
      return
    }
    if (piece.steps >= FALLS_EVERY) piece.steps = 0
    if (piece.steps === 1) tell(run, piece, "twinkles", starAt(piece, 0))
    if (piece.steps === TWINKLES) tell(run, piece, "falls", starAt(piece, 0))
    if (!isFalling(piece.steps)) return
    const { x, y } = starAt(piece, piece.steps)
    const star = {
      left: x - CATCH,
      right: x + CATCH,
      top: y - CATCH,
      bottom: y + CATCH,
    }
    if (run.hero.isGrounded || !overlaps(boxOf(run.hero), star)) return
    setState(piece, "caught")
    if (!goAhead(run)) giveWards(run, 1)
    answerHigh(run, piece, { x, y })
  },
}
