import { cosOf } from "@/src/sim/angles"
import { CELL } from "@/src/sim/grid"
import type { FurnitureKind, Ledge, Piece } from "./piece"

/** The part of a quilt that goes up and down with whoever is under it. */
export const BREATH = { width: 6 * CELL, low: 44, up: 3.4 * CELL }
const BREATH_STEPS = 340

/** How far it is up now, from 0 to 1. Its mark is where it is lowest. */
export const breathOf = ({ steps, homeX }: Piece) =>
  0.5 - 0.5 * cosOf((steps / BREATH_STEPS) * Math.PI * 2 + homeX / 700)

export const quiltBreath: FurnitureKind = {
  ledges: ({ homeX, y }): Ledge[] => [
    { left: homeX - BREATH.width / 2, right: homeX + BREATH.width / 2, y },
  ],
  step(piece) {
    piece.y = piece.homeY - BREATH.low - breathOf(piece) * BREATH.up
  },
}
