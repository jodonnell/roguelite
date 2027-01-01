import {
  boxAround,
  isPeaceful,
  partsOf,
  secretOf,
  solve,
} from "@/src/sim/secrets/secret"
import type { Run } from "@/src/sim/state"
import type { Laid } from "@/src/sim/secrets/secret"
import { type FurnitureKind, KEEPS_QUIET, setState, tell } from "./piece"

/** How high over its foot it hangs, and how large it is to each side. */
export const CHIME_HIGH = 118
export const CHIME = 38
/** One swing may meet more than one. Only the first of these counts. */
const SAME_SWING = 14
/** The spark goes on to the next after so many steps, and rests after the last. */
const SPARK_STEPS = 34
const SPARK_RESTS = 3

/**
 * Where the spark is that shows the order: at which of them, and how far on its way to
 * the next. It is nowhere while it rests.
 */
export const sparkAt = (
  { parts, isSolved }: Laid,
  step: number,
): { at: number; part: number } | null => {
  const at = Math.floor(step / SPARK_STEPS) % (parts.length + SPARK_RESTS)
  if (isSolved || at >= parts.length) return null
  return { at, part: (step % SPARK_STEPS) / SPARK_STEPS }
}

const strike = (run: Run, laid: Laid, id: number) => {
  const all = partsOf(run, laid)
  const piece = all.find((one) => one.id === id)
  const next = all.find(({ state }) => state === "")
  if (!piece || !next || piece.state === "lit") return
  const isSameSwing = run.step - laid.touchedAt < SAME_SWING
  if (piece === next) {
    laid.touchedAt = run.step
    setState(piece, "lit")
    tell(run, piece, "rings", { x: piece.x, y: piece.y - CHIME_HIGH })
    if (all.every(({ state }) => state === "lit")) solve(run, laid)
  } else if (!isSameSwing) {
    laid.touchedAt = run.step
    for (const one of all) setState(one, "")
    tell(run, piece, "sours", { x: piece.x, y: piece.y - CHIME_HIGH })
  }
}

/** One of a few panes on strings, which want to be struck in their order. */
export const chime: FurnitureKind = {
  asks: KEEPS_QUIET,
  boxes: ({ x, y }) => [
    boxAround({ x, y: y - CHIME_HIGH + CHIME }, CHIME, 2 * CHIME),
  ],
  struck(piece, run) {
    const laid = secretOf(run, piece)
    // In a fight they only swing.
    if (laid && isPeaceful(run)) strike(run, laid, piece.id)
  },
}
