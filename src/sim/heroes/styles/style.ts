import type { GameEvent } from "@/src/sim/events"
import type { Grid } from "@/src/sim/grid"
import type { Hero } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"

/** All that a hero moves by. The bots think ahead with these, without a run. */
export type Moving = Readonly<{
  hero: Hero
  stats: Stats
  grid: Grid
  events: GameEvent[]
}>

/**
 * What the attack button does with the weapon that a hero sets out with, on the
 * ground and in the air. One that it finds is swung as that weapon says.
 */
type Attack = Readonly<{
  /** What a blow usually takes, as a part of the damage in the stats, if not that. */
  usual?: number
  /**
   * In each step in which it could begin a blow: while it is free, and all through a
   * swing. `hero.attackWait` is above 0 while a press waits, and `hero.held.attack`
   * says whether the key is held. Begin one with `startBlow` or `startPlunge`: each
   * can have stats of its own. `hero.chain` is there to count blows in a row.
   */
  press: (now: Moving) => void
  /** First in each step of a swing or a plunge: to hold it back, or to steer. */
  during?: (now: Moving) => void
  /** Once in each swing, as it begins to hit. For shots, and all that needs a run. */
  strike?: (run: Run) => void
}>

type Dash = Readonly<{
  /**
   * In each step of the dash. The first is `hero.moveSteps` 1. It goes on until this
   * says `startMove(hero, "free")`, or anything else begins.
   */
  step: (now: Moving) => void
  /** It falls and lands, as when it runs. If not, `step` alone says how it moves. */
  falls?: boolean
  /** In each step of the dash, for what it hits on its way. */
  strike?: (run: Run) => void
}>

/** How a hero fights, if not as all do. Its stats `ownAttack` and `ownDash` name it. */
export type Style = Readonly<{ attack?: Attack; dash?: Dash }>
