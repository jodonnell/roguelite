import type { Foe, FoeKind } from "@/src/sim/foes/foe"
import { setMood } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"

/** What only a champion has: null for all other foes. */
export type Reign = {
  /** How often it has begun to attack, in one way or the other. */
  attacks: number
  /** Which part of its trick it is at, if that goes on after another wind-up. */
  beat: number
}

/**
 * An attack that only the champion has. It goes "windup", "strike", "rest" too,
 * and no blow breaks it off: it has to be answered.
 */
type OwnTrick = Readonly<{
  windupSteps: number
  /** The wind-ups between two parts of it. */
  againSteps?: number
  restSteps: number
  /** One step of the wind-up, with this many to go. Otherwise it stands still. */
  prepare?: (foe: Foe, run: Run, left: number) => void
  /** One step of the strike. Tells whether it goes on, winds up again, or is done. */
  strike: (foe: Foe, run: Run) => "on" | "again" | "done"
}>
/** Or it does what it always does, and something more on top of it. */
type Extra = Readonly<{ extra: (foe: Foe, run: Run) => void }>

/** A foe of one kind with a name of its own. */
export type Champion = Readonly<{
  name: string
  /** How much larger it is than others of its kind. */
  size: number
  /** How many pixels its crown stands over that: it can be hit there too. */
  crown?: number
  /** How much more it takes. */
  health: number
  /**
   * How much likelier it is than others in its room to wear the crown, for kinds
   * that are in few rooms.
   */
  chances?: number
  /** What it leaves behind besides. */
  gold: number
  /**
   * Whether its next attack is the trick. If it doesn't say, that is every other
   * one, and always the one after it was broken off.
   */
  wants?: (foe: Foe, run: Run) => boolean | null
  trick: OwnTrick | Extra
}>

/** The name of the trick, as an attack of the foe. */
export const TRICK = "trick"

/** A champion is thrown less far than others, and stopped for less long. */
export const CHAMPION_WEIGHT = 1.8
export const CHAMPION_STUN = 6

const isUp = ({ attack, mood }: Foe) => attack === TRICK && mood !== "idle"

/** Whether it winds up or strikes with its trick. No blow stops or moves it then. */
export const isAtTrick = (foe: Foe): boolean => isUp(foe) && foe.mood !== "rest"

/** Whether a blow doesn't make it begin to wait all over again. */
export const keepsItsMood = ({ reign, mood }: Foe): boolean =>
  !!reign && (mood === "idle" || mood === "rest")

const stepTrick = (trick: OwnTrick, foe: Foe, reign: Reign, run: Run) => {
  const { windupSteps, againSteps = windupSteps, restSteps } = trick
  switch (foe.mood) {
    case "windup": {
      const left = (reign.beat ? againSteps : windupSteps) - foe.moodSteps
      if (trick.prepare) trick.prepare(foe, run, left)
      else foe.vx = 0
      if (left <= 0) setMood(foe, "strike")
      break
    }
    case "strike": {
      const next = trick.strike(foe, run)
      if (next === "on") break
      reign.beat += 1
      setMood(foe, next === "again" ? "windup" : "rest")
      break
    }
    case "rest":
      foe.vx *= 0.85
      if (foe.moodSteps < restSteps) break
      foe.attack = ""
      setMood(foe, "idle")
      break
  }
}

/** What a champion does in a step: as its kind does, but for its trick. */
export const actAs =
  ({ trick, wants }: Champion, act: FoeKind["act"]): FoeKind["act"] =>
  (foe, run) => {
    const { reign, mood } = foe
    if (!reign) return
    // It counts once it has its turn, and not when it only asked for it.
    const isFirstStep = mood === "windup" && foe.moodSteps === 1
    if (isFirstStep && reign.beat === 0) reign.attacks += 1
    if (isUp(foe) && "strike" in trick) {
      stepTrick(trick, foe, reign, run)
      return
    }
    act(foe, run)
    if (isUp(foe) && "extra" in trick) trick.extra(foe, run)
    if (mood !== "idle" || foe.mood !== "windup") return
    const isNext = wants?.(foe, run) ?? reign.attacks % 2 === 1
    foe.attack = isNext ? TRICK : ""
    reign.beat = 0
  }
