import type { Piece } from "@/src/sim/furniture/piece"
import { tell } from "@/src/sim/furniture/piece"
import type { Run } from "@/src/sim/state"
import { HIGH_NAMES, type HighName } from "./names"

/** What a family knows of the secrets high up. It is handed down, and never changed in place. */
export type HighLore = Readonly<{
  /** Those that one of them has found out. */
  found: readonly HighName[]
  /** How far the plant in the attic has grown, from 0. */
  grown: number
  /** Who gave it water, the last of all last. */
  waterers: readonly string[]
}>

export const NO_HIGH_LORE: HighLore = { found: [], grown: 0, waterers: [] }

export const highLoreOf = ({ hidden: { lore } }: Pick<Run, "hidden">) =>
  lore?.high ?? NO_HIGH_LORE

/** The castle of a day has no family that could remember it. */
export const learnHigh = (run: Run, more: Partial<HighLore>) => {
  const { lore } = run.hidden
  if (lore) lore.high = { ...highLoreOf(run), ...more }
}

/** One of them is found out. */
export const answerHigh = (
  run: Run,
  piece: Piece,
  at: Readonly<{ x: number; y: number }>,
) => {
  tell(run, piece, "found", at)
  const name = HIGH_NAMES.find((one) => one === piece.kind)
  const { found } = highLoreOf(run)
  if (name && !found.includes(name)) learnHigh(run, { found: [...found, name] })
}
