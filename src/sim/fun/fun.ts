import type { Run } from "@/src/sim/state"
import type { Cracks } from "./cracks"

/*
 * An idea that is only tried out: see docs/reports/wild-fight.md. It is there only with its
 * name in the address, as in /?debug&fun=crack, and the plain game doesn't know it.
 */

const funNames = ["crack"] as const
export type FunName = (typeof funNames)[number]
export type Fun = Cracks

export const isFunName = (name: string | null): name is FunName =>
  (funNames as readonly (string | null)[]).includes(name)

export type FunWhat =
  /** A blow has cracked the window. */
  | "cracks"
  /** A dash has met a crack, and one piece after the other breaks. */
  | "lit"
  | "breaks"

/** What is seen and heard of it. Its `force` is from 0 to 1. */
export const tell = (
  run: Run,
  what: FunWhat,
  { x, y }: Readonly<{ x: number; y: number }>,
  force = 0,
) => run.events.push({ type: "fun", what, x, y, force })
