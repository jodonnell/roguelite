import type { Ringer } from "@/src/sim/ringers"
import type { Hero } from "@/src/sim/hero"
import type { Stats } from "@/src/sim/stats"

/*
 * Two ideas that are only tried out, behind `/?debug&fun=`: see
 * docs/reports/wild-family.md. The plain game has none of this.
 */

export const FELLOWS_NAMES = ["piggyback", "relief"] as const
/** Carry home who fell, or have who came home take one's place. */
export type FellowsName = (typeof FELLOWS_NAMES)[number]

/** One who fell, and has sat in the castle since. */
export type Sitter = {
  ringer: Ringer
  /** What its blows do, and the body that it is drawn by. */
  stats: Stats
  hero: Hero
  /** In how many more castles it can be found, this one among them. */
  hopes: number
  room: number
  mood: "sits" | "rides" | "flies"
  /** For how many steps it was in that mood. */
  steps: number
  /** For so many steps it strikes at nothing. */
  rest: number
  /** It has called out to who came by, in this room. */
  hasCalled: boolean
}

/** One who comes down to take the hero's place. */
type Coming = Readonly<{ ringer: Ringer; before: Ringer; steps: number }>

export type Fellows = {
  name: FellowsName
  sitters: Sitter[]
  /** Who sits on whose shoulders, by their places in `sitters`: the lowest first. */
  riders: number[]
  /** Those at home who stand by the rope: the first comes next. */
  ready: Ringer[]
  /** For how many steps the rope was pulled. */
  pulled: number
  coming: Coming | null
  /** Who was taken home by it in this castle. */
  relieved: Ringer[]
  /** Whether those at home have asked whether they are to come. */
  hasAsked: boolean
  /** The health of the hero a step ago. */
  health: number
}

/** What a run begins with. */
export type FellowsPlan = Readonly<{
  name: FellowsName
  waiting: readonly Readonly<{ ringer: Ringer; hopes: number }>[]
  ready: readonly Ringer[]
}>

export type FellowsWhat =
  /** Somebody who sits there has seen the hero. */
  | "calls"
  | "climbs"
  /** It strikes at who comes from its side. */
  | "strikes"
  | "thrown"
  | "left"
  | "home"
  /** The rope is pulled, somebody lands, and the other is gone. */
  | "asks"
  | "pulls"
  | "lands"
  | "waves"

/** What the family does in the castle, who does it, and where. */
export type FellowsEvent = Readonly<{
  type: "fellows"
  what: FellowsWhat
  who: Ringer
  /** The hero, or whoever it is said to. */
  to: Ringer
  x: number
  y: number
  /** How high it sits, or 0. */
  at: number
  /** It strikes at somebody who was about to strike. */
  isWarning?: boolean
}>

export const firstNameOf = ({ name }: Pick<Ringer, "name">) =>
  name.split(" ")[0]
