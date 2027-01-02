import { type Box, boxOf, overlaps } from "@/src/sim/body"
import { hurtHero } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import type { FurnitureKind, Piece } from "./piece"
import { setState, tell } from "./piece"

/** The bell of the Tollcrab with nobody in it, as large as it is on the crab. */
const WIDTH = 200
const HEIGHT = 134
const FLIGHT_STEPS = 50
const GRAVITY = 0.9
const DAMAGE = 12

const boxOfBell = ({ x, y }: Piece): Box => ({
  left: x - WIDTH / 2,
  right: x + WIDTH / 2,
  top: y - HEIGHT,
  bottom: y,
})

/** Where it hurts now, and how much. It is over everybody's head on its way up. */
export const harmOfThrown = (piece: Piece | undefined) =>
  piece?.state === "flies" && piece.vy > 0
    ? [{ ...boxOfBell(piece), damage: DAMAGE }]
    : []

/** It flies from here to where its shadow lies. */
export const throwBell = (piece: Piece, run: Run, x: number, y: number) => {
  piece.homeX = piece.x
  const down = piece.homeY - y
  Object.assign(piece, {
    x,
    y,
    wasX: x,
    wasY: y,
    vx: (piece.homeX - x) / FLIGHT_STEPS,
    vy: down / FLIGHT_STEPS - (GRAVITY * (FLIGHT_STEPS + 1)) / 2,
  })
  setState(piece, "flies")
  tell(run, piece, "flies")
}

/**
 * What the Tollcrab throws over the hero. It "aims": there is only a shadow on the floor.
 * Then it "flies", and "lies" there until the crab has it back.
 */
export const thrownBell: FurnitureKind = {
  step(piece, run) {
    if (piece.state !== "flies") return
    piece.vy += GRAVITY
    piece.x += piece.vx
    piece.y += piece.vy
    for (const { damage, ...box } of harmOfThrown(piece)) {
      if (!overlaps(box, boxOf(run.hero))) continue
      hurtHero(run, damage, piece.x, { piece: piece.kind })
    }
    if (piece.steps < FLIGHT_STEPS) return
    Object.assign(piece, { x: piece.homeX, y: piece.homeY, vx: 0, vy: 0 })
    setState(piece, "lies")
    tell(run, piece, "lands")
  },
}
