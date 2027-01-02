import type { Run } from "@/src/sim/state"
import type { Again } from "./again"

/*
 * An idea that is only tried out: see docs/reports/wild-run.md. It is there only with its
 * name in the address, as in /?debug&fun=again, and the plain game doesn't know it.
 */

const wildNames = ["again"] as const
export type WildName = (typeof wildNames)[number]

export const isWildName = (name: string | null): name is WildName =>
  (wildNames as readonly (string | null)[]).includes(name)

export type Wild = {
  name: WildName
  again: Again | null
}

export const createWild = (name: WildName): Wild => ({
  name,
  again: null,
})

export type WildWhat = "begins" | "learned" | "round" | "strikes" | "together"

export const tellWild = (
  run: Run,
  what: WildWhat,
  { x, y }: Readonly<{ x: number; y: number }>,
) => run.events.push({ type: "wild", what, x, y })
