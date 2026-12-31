import type { Box, Direction } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { allFurniture } from "@/src/sim/furniture"
import { CREAK_STEPS, IRON_HALF } from "@/src/sim/furniture/flatIron"
import type { FurnitureKind, Piece } from "@/src/sim/furniture/piece"
import {
  farthest,
  RAM_HALF,
  RAM_HIGH,
  SCRAPE_STEPS,
  wayOf,
} from "@/src/sim/furniture/toyRam"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"

/*
 * What a bot knows of the gong, the iron and the ram: where they hurt, and when it is
 * worth its while to set them off.
 */

/** It goes to one only if there is a foe as near to it as this. */
const NEAR = 14 * CELL
/** What a foe that sees stars is worth, in health. */
const STARS_WORTH = 9

const piecesIn = (run: Run) => run.rooms[run.at].pieces

const isLure = ({ kind }: Piece) =>
  kind === "dinnerGong" || kind === "flatIron" || kind === "toyRam"

export const lureIn = (run: Run): Piece | undefined =>
  piecesIn(run).find(isLure)

export const boxesOfLure = (piece: Piece, run: Run): readonly Box[] => {
  const kind: FurnitureKind = allFurniture()[piece.kind]
  return kind.boxes?.(piece, run) ?? []
}

/** All that it goes over, if it goes this way. */
const zoneOf = (piece: Piece, run: Run, way: Direction): Box | null => {
  const { homeX, homeY } = piece
  if (piece.kind === "flatIron") {
    const top = homeY - 4 * CELL
    return {
      left: homeX - IRON_HALF,
      right: homeX + IRON_HALF,
      top,
      bottom: homeY,
    }
  }
  if (piece.kind !== "toyRam") return null
  const end =
    homeX + way * (farthest(piece, run.rooms[run.at].grid, way) + RAM_HALF)
  return {
    left: Math.min(homeX, end),
    right: Math.max(homeX, end),
    top: homeY - RAM_HIGH,
    bottom: homeY,
  }
}

/** Where it will hurt the hero, and in how many steps, if it was set off. */
export const dangerIn = (run: Run): { box: Box; after: number } | null => {
  const piece = lureIn(run)
  if (!piece || (piece.state !== "warns" && piece.state !== "acts")) return null
  const box = zoneOf(piece, run, wayOf(piece))
  const warns = piece.kind === "flatIron" ? CREAK_STEPS : SCRAPE_STEPS
  const after = piece.state === "warns" ? warns - piece.steps : 0
  return box && { box, after }
}

export const isNearLure = (piece: Piece, foes: readonly Foe[]) =>
  foes.some(
    ({ x, y }) =>
      Math.abs(x - piece.homeX) < NEAR && Math.abs(y - piece.homeY) < 5 * CELL,
  )

/** What there is to be had from setting it off now, in health. */
export const worthOfLure = (
  piece: Piece,
  run: Run,
  way: Direction,
  foes: readonly Foe[],
): number => {
  const box = zoneOf(piece, run, way)
  let worth = 0
  for (const foe of foes) {
    const isIn = box
      ? foe.x > box.left - 20 &&
        foe.x < box.right + 20 &&
        foe.y > box.top &&
        foe.y - foe.height < box.bottom
      : Math.abs(foe.x - run.hero.x) < NEAR
    if (!isIn) continue
    worth += box ? Math.min(foe.health, 60) * 0.7 : STARS_WORTH
    if (!box && kindOf(foe.kind).weight > 5) worth += 4
  }
  return worth
}
