import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import type { Again } from "./again"

/*
 * Two ideas that are only tried out: see docs/reports/wild-run.md. Each is there only with
 * its name in the address, as in /?debug&fun=ribbon, and the plain game knows neither.
 */

const wildNames = ["ribbon", "again"] as const
export type WildName = (typeof wildNames)[number]

export const isWildName = (name: string | null): name is WildName =>
  (wildNames as readonly (string | null)[]).includes(name)

/** What can be learned by doing it. Each is said until it has been done. */
export type Lesson = "take" | "lure" | "dash" | "bat"

export type Wild = {
  name: WildName
  /** The foe on the ribbon. It is among the foes of the room that the hero is in. */
  tied: Foe | null
  /** The last foe of a room, which kneels there until the hero has made up its mind. */
  kneeling: Foe | null
  /** For so many more steps the one on the ribbon flies through the others. */
  flungSteps: number
  /** Whom it has hit in this flight or in this strike, by number. */
  struck: number[]
  /** For how many steps it hasn't got to the hero, though the ribbon is taut. */
  stuckSteps: number
  known: Lesson[]
  again: Again | null
}

export const createWild = (name: WildName): Wild => ({
  name,
  tied: null,
  kneeling: null,
  flungSteps: 0,
  struck: [],
  stuckSteps: 0,
  known: [],
  again: null,
})

export type WildWhat =
  | "kneels"
  | "ties"
  | "flings"
  | "bats"
  | "bowls"
  | "hitsOthers"
  | "begins"
  | "learned"
  | "round"
  | "strikes"
  | "together"

export const tellWild = (
  run: Run,
  what: WildWhat,
  { x, y }: Readonly<{ x: number; y: number }>,
) => run.events.push({ type: "wild", what, x, y })
