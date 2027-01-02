import type { Foe } from "@/src/sim/foes/foe"
import type { Blow, Harm } from "@/src/sim/heroes/knacks/knack"
import type { Moving } from "@/src/sim/heroes/styles/style"
import type { Hero } from "@/src/sim/hero"
import type { Shot } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"
import type { WeaponName } from "@/src/sim/weapons"

/**
 * How a weapon is fought with that does what no stat says: a trick on top of whatever
 * its hero does with the attack key, so that it knows nothing of any hero. `State` is all that it
 * keeps, as plain data in `hero.craft`, and is new with each weapon that is taken.
 * None of these is called while all stands still.
 */
export type Way<State> = Readonly<{
  create: () => State
  /**
   * A swing or a plunge of the hero's begins, whichever that is. `hero.attackWait` is
   * still above 0 if the key was pressed for it, and not only held on.
   */
  begins?: (state: State, now: Moving, isPlunge: boolean) => void
  /** What becomes of the stats of that blow, with all that the hero makes of it. */
  change?: (state: State, stats: Stats) => Partial<Stats>
  /** Once in each swing, as it begins to hit. */
  cuts?: (state: State, run: Run) => void
  /**
   * In each step before the hero is moved, and after all that it does of its own: its
   * speed can still be changed here, by something that it hangs from.
   */
  tows?: (state: State, now: Moving) => void
  /** In each step, after what the hero swings has hit. What it hits by itself is here. */
  step?: (state: State, run: Run) => void
  /** A blow of the hero's is about to land, and can still be changed. */
  strike?: (state: State, run: Run, blow: Blow) => void
  /** It has landed. The foe may have fallen by it. */
  hit?: (state: State, run: Run, blow: Readonly<Blow>) => void
  felled?: (state: State, run: Run, foe: Foe) => void
  /** Whether the weapon takes this for the hero, who is then not hurt. */
  takes?: (state: State, run: Run, harm: Harm) => boolean
  /** What is left of a harm to the hero. */
  softens?: (state: State, run: Run, damage: number) => number
  hurt?: (state: State, run: Run, harm: Harm) => void
  /** A swing has met a shot. Tells whether it is dealt with. */
  meets?: (state: State, run: Run, shot: Shot) => boolean
  enteredRoom?: (state: State, run: Run) => void
}>

/** Shows that a weapon does something here, in a word of its own, as far as this. */
export const tellCraft = (
  run: Pick<Run, "events">,
  weapon: WeaponName,
  what: string,
  { x, y }: Readonly<{ x: number; y: number }>,
  { force = 0, reach = 0 }: Readonly<{ force?: number; reach?: number }> = {},
) => run.events.push({ type: "craft", weapon, what, x, y, force, reach })

/** Where the end of a weapon is that is held out so far, or up in a blow upwards. */
export const tipOf = (
  { x, y, height, facing, isHigh }: Hero,
  reach: number,
): Readonly<{ x: number; y: number }> => {
  const middle = y - height / 2
  return isHigh
    ? { x, y: middle - reach }
    : { x: x + facing * reach, y: middle }
}
