import { CELL } from "@/src/sim/grid"
import type { FurnitureKind } from "./piece"

export const FLUE = { half: 0.95 * CELL, high: 0.95 * CELL }

/** A chimney on the roofs of the Bridegone. It is there to be seen. */
export const flue: FurnitureKind = {}
