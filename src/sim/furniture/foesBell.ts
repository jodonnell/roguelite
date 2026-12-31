import { boxOf, type Box, isClear, overlaps } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL, cellAt, type Grid } from "@/src/sim/grid"
import { nextIdIn } from "@/src/sim/room"
import { createFoe } from "@/src/sim/stepFoes"
import {
  boxAround,
  isPeaceful,
  secretOf,
  solve,
} from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import {
  type FurnitureKind,
  KEEPS_QUIET,
  type Piece,
  setState,
  tell,
} from "./piece"

/** It hangs this high over the floor, low enough for the shortest foe. */
export const BELL = { width: 92, height: 104, high: 34 }

const bellBox = ({ x, y }: Piece, more = 0): Box =>
  boxAround(
    { x, y: y - BELL.high + more },
    BELL.width / 2 + more,
    BELL.height + 2 * more,
  )

/** Whether one of its foes has just been thrown against it. */
const isRung = (piece: Piece, run: Run): boolean => {
  const foe = secretOf(run, piece)?.foe
  return run.rooms[run.at].foes.some(
    (one) =>
      one.kind === foe &&
      one.stunSteps > 0 &&
      overlaps(boxOf(one), bellBox(piece)),
  )
}

/** Rings it, whoever did so. */
export const ringBell = (piece: Piece, run: Run) => {
  const laid = secretOf(run, piece)
  if (piece.state !== "" || !laid) return
  setState(piece, "rings")
  tell(run, piece, "rings", { x: piece.x, y: piece.y - BELL.high })
  solve(run, laid)
}

/** Whether something fell so near to it that it still rings. */
export const isAtBell = (
  piece: Piece,
  { x, y }: Readonly<{ x: number; y: number }>,
): boolean => {
  const { left, right, top, bottom } = bellBox(piece, NEAR)
  return x > left && x < right && y > top && y < bottom
}
const NEAR = 40

/** So many clonks are heard by whoever is left of them, somewhere in the castle. */
const CALLS_AFTER = 3
/** It comes in so many cells from the bell. */
const COMES_IN = [5, 4, 6, 3]
const DAZED_STEPS = 50

/** Whether a foe has floor there, and the room to stand on it. */
const isGood = ({ x, y, ...foe }: Foe, grid: Grid) => {
  const below = cellAt(grid, Math.floor(x / CELL), Math.floor((y + 1) / CELL))
  const holds = below === "solid" || below === "platform"
  return holds && isClear({ ...foe, x, y }, grid)
}

/** Has another of its foes come, so that the bell isn't lost when the last has fallen. */
const callFoe = (piece: Piece, run: Run) => {
  const kind = secretOf(run, piece)?.foe
  const room = run.rooms[run.at]
  if (!kind) return
  const { hero } = run
  const far = hero.x < piece.x ? 1 : -1
  const [foe] = COMES_IN.flatMap((cells) =>
    [far, -far].map((way) => way * cells),
  )
    .map((by) => createFoe(kind, nextIdIn(room), piece.x + by * CELL, piece.y))
    .filter((one) => isGood(one, room.grid))
  if (!foe) return
  foe.facing = foe.x < hero.x ? 1 : -1
  foe.stunSteps = DAZED_STEPS
  // Nobody grows rich by ringing for them.
  foe.isCopy = true
  room.foes.push(foe)
  run.events.push({ type: "arrived", x: foe.x, y: foe.y - foe.height / 2 })
}

/**
 * A bell with somebody's likeness on it. No weapon makes it ring, only a blow that
 * throws that somebody against it.
 */
export const foesBell: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: (piece) => (piece.state === "" ? [bellBox(piece)] : []),
  struck(piece, run) {
    tell(run, piece, "clonks", { x: piece.x, y: piece.y - BELL.high })
    if (piece.hits % CALLS_AFTER === 0 && isPeaceful(run)) callFoe(piece, run)
  },
  step(piece, run) {
    if (isRung(piece, run)) ringBell(piece, run)
  },
}
