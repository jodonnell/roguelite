import { isLit } from "./candles/candles"
import type { Foe, FoeKind } from "./foes/foe"
import { isInSight } from "./sight"
import type { Run } from "./state"
import { kindOf } from "./stepFoes"

/*
 * Foes in one room take turns. Each asks for one by going from "idle" to "windup".
 * If it isn't its turn yet, it goes on as it was, and asks again in the next step.
 * Nothing in the file of a foe has to know of this.
 */

/** For so many foes there is one turn more at the same time. */
const FOES_PER_TURN = 3
const MOST_TURNS = 3
/** From one wind-up to the next, so that each is seen to begin. */
const BEGINS_APART = 14
/** From one strike to the next: time to be done with the first. */
export const LANDS_APART = 20
/** After this much of a strike another may begin: some go on for long. */
const STRIKES_FOR = 30

/** How many of so many foes may attack at the same time. */
export const turnsIn = (foes: number) =>
  Math.min(MOST_TURNS, Math.ceil(foes / FOES_PER_TURN))

/** Two that do something together have one turn between them. */
const isFollower = ({ bond }: Foe) => !!bond && !bond.isLead

/** A boss does as it likes, and a foe that harms nobody needs no turn. */
const isFree = ({ kind, attack }: Foe) => {
  const { isBoss, helps } = kindOf(kind)
  return !!isBoss || (!!helps && attack === "")
}

const isAttacking = (foe: Foe) =>
  foe.mood === "windup" ||
  (foe.mood === "strike" && foe.moodSteps < STRIKES_FOR)

/** Those that a foe takes turns with. Neither what nobody sees nor what is held does. */
const othersThan = (foe: Foe, run: Run) =>
  run.rooms[run.at].foes.filter(
    (other) =>
      other !== foe &&
      other.heldSteps === 0 &&
      !isFree(other) &&
      isInSight(other, run),
  )

export const mayBegin = (foe: Foe, run: Run): boolean => {
  const others = othersThan(foe, run)
  const attacking = others.filter(
    (other) => isAttacking(other) && !isFollower(other),
  )
  const more = isLit(run, "fullHouse") ? 1 : 0
  if (attacking.length >= turnsIn(others.length + 1) + more) return false
  if (
    attacking.some(
      ({ mood, moodSteps }) => mood === "windup" && moodSteps < BEGINS_APART,
    )
  )
    return false
  // Whoever has waited longest is next, unless something has stopped it.
  return !others.some(
    ({ waited, stunSteps }) => stunSteps === 0 && waited > foe.waited + 1,
  )
}

/** Whether another has just struck, or is just done, so that this one holds back. */
export const isTooSoon = (foe: Foe, run: Run) =>
  othersThan(foe, run).some(
    (other) =>
      other.id !== foe.bond?.mate &&
      (other.mood === "strike" || other.mood === "rest") &&
      // Two together have acted before all others in this step.
      other.moodSteps - (other.bond ? 1 : 0) < LANDS_APART,
  )

/** Lets a foe do what it wants to in this step, if that is its turn. */
export const actInTurn = (foe: Foe, run: Run, act: FoeKind["act"]) => {
  const { mood, moodSteps, attack } = foe
  act(foe, run)
  if (isFree(foe)) return
  if (mood === "idle" && foe.mood === "windup") {
    if (mayBegin(foe, run)) foe.waited = 0
    else {
      Object.assign(foe, { mood, moodSteps, attack })
      foe.waited += 1
    }
  } else if (mood === "windup" && foe.mood === "strike") {
    // It holds its breath, and warns for a moment longer.
    if (isTooSoon(foe, run)) {
      Object.assign(foe, { mood, moodSteps: moodSteps - 1 })
    }
  } else foe.waited = 0
}
