import type { Run } from "@/src/sim/state"
import type { Bait } from "./bait"
import type { Lucky } from "./lucky"
import type { Teapot } from "./teapot"

/*
 * Ideas that are only tried out: see docs/reports/fun.md. Each is there only with its
 * name in the address, as in /?debug&fun=bait, and the plain game knows none of them.
 */

const funNames = ["bait", "lucky", "teapot"] as const
export type FunName = (typeof funNames)[number]

/** A word over somebody's head, for so many steps more. */
type Said = Readonly<{
  who: "hunter" | "lucky" | "hero"
  text: string
  steps: number
}>

export type Fun = {
  name: FunName
  said: Said | null
  /** For how many steps the hero has knelt, and how often the hunter fell for gold. */
  kneels: number
  had: number
  bait: Bait | null
  lucky: Lucky | null
  pot: Teapot | null
}

export const isFunName = (name: string | null): name is FunName =>
  (funNames as readonly (string | null)[]).includes(name)

export const createFun = (name: FunName): Fun => ({
  name,
  said: null,
  kneels: 0,
  had: 0,
  bait: null,
  lucky: null,
  pot: null,
})

export const say = (fun: Fun, who: Said["who"], text: string, steps = 90) => {
  fun.said = { who, text, steps }
}

/** What is heard of it, in a word of its own. */
export const tell = (
  run: Run,
  what: FunWhat,
  { x, y }: Readonly<{ x: number; y: number }> = run.hero,
) => run.events.push({ type: "fun", what, x, y })

export type FunWhat =
  | "drops"
  | "counts"
  | "loses count"
  | "furious"
  | "fed"
  | "gasps"
  | "slams"
  | "avenged"
  | "whistles"
  | "answers"
  | "clonks"
