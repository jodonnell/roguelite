import type { Run } from "@/src/sim/state"
import type { Boo } from "./boo"
import type { Cracks } from "./cracks"

/*
 * Ideas that are only tried out: see docs/reports/wild-fight.md. Each is there only with
 * its name in the address, as in /?debug&fun=crack, and the plain game knows none of them.
 */

const funNames = ["crack", "boo"] as const
export type FunName = (typeof funNames)[number]
export type Fun = Cracks | Boo

export const isFunName = (name: string | null): name is FunName =>
  (funNames as readonly (string | null)[]).includes(name)

export type FunWhat =
  /** A blow has cracked the window. */
  | "cracks"
  /** A dash has met a crack, and one piece after the other breaks. */
  | "lit"
  | "breaks"
  | "shouts"
  /** Nobody was about to strike. */
  | "fizzles"
  | "frightened"
  /** It knows that shout already, or is a lord. */
  | "unmoved"
  /** It has hit one of its own. */
  | "oops"

/** What is seen and heard of it. Its `force` is from 0 to 1. */
export const tell = (
  run: Run,
  what: FunWhat,
  { x, y }: Readonly<{ x: number; y: number }>,
  force = 0,
  foe?: number,
) => run.events.push({ type: "fun", what, x, y, force, foe })
