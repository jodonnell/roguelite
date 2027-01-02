import { type Box, boxOf } from "./body"
import { isLit } from "./candles/candles"
import { byBoldness } from "./climb"
import type { Foe, FoeKind } from "./foes/foe"
import { isBat } from "./foes/vespergilt"
import { isHere, isHunter } from "./hunter/hunter"
import { isInSight } from "./sight"
import type { Run } from "./state"
import { kindOf } from "./foes/kinds"

/*
 * Foes in one room take turns. Each asks for one by going from "idle" to "windup".
 * If it isn't its turn yet, it goes on as it was, and asks again in the next step.
 * Nothing in the file of a foe has to know of this.
 */

/*
 * Where they are bold, more of them have a turn at once, and wait less for each other.
 * What each of these is, is told for the kindest room and for the boldest.
 */

/** For so many foes there is one turn more at the same time. */
const FOES_PER_TURN = [2.5, 1.25] as const
const MOST_TURNS = [3, 6] as const
/**
 * From one wind-up to the next, so that each is seen to begin. Most of them take about as
 * long, so this is also what lies between two blows.
 */
const BEGINS_APART = [18, 6] as const
/** From one strike to the next: time to be done with the first. */
const LANDS_APART = [16, 12] as const
/** After this much of a strike another may begin: some go on for long. */
const STRIKES_FOR = 30

/** How many of so many foes may attack at the same time. */
export const turnsIn = (foes: number, boldness = 0) =>
  Math.min(
    Math.round(byBoldness(boldness, ...MOST_TURNS)),
    Math.ceil(foes / byBoldness(boldness, ...FOES_PER_TURN)),
  )
/** How many steps there are at least from one strike to the next. */
export const landsApart = (boldness = 0) =>
  Math.round(byBoldness(boldness, ...LANDS_APART))

/** Two that do something together have one turn between them. */
const isFollower = ({ bond }: Foe) => !!bond && !bond.isLead

/** A boss does as it likes, a swarm goes all at once, and who harms nobody needs no turn. */
const isFree = ({ kind, attack }: Foe) => {
  const { isBoss, helps, strikesTogether } = kindOf(kind)
  return (
    !!isBoss ||
    !!strikesTogether ||
    isHunter({ kind }) ||
    (!!helps && attack === "")
  )
}

const isAttacking = (foe: Foe) =>
  foe.mood === "windup" ||
  (foe.mood === "strike" && foe.moodSteps < STRIKES_FOR)

/** Nearer to each other than this they rear up into each other. */
const BESIDE = 30
/** What flies over another is seen, unless more of it than this is in that one. */
const SHARES = 0.25

/** Whether it stands in another who attacks: nobody would see its wind-up. So it waits. */
const standsInOne = (foe: Foe, attacking: readonly Foe[]) => {
  const one = boxOf(foe)
  return attacking.some((other) => {
    if (other === foe) return false
    const two = boxOf(other)
    const wide = Math.min(one.right, two.right) - Math.max(one.left, two.left)
    const high = Math.min(one.bottom, two.bottom) - Math.max(one.top, two.top)
    return wide > -BESIDE && high > SHARES * Math.min(foe.height, other.height)
  })
}

/** Before so much of another, one of a swarm is lost. */
const LOST = 0.3
/** It looks no longer than this for a place where it is seen. */
const PATIENCE = 180

const isLostIn = (foe: Foe, { left, right, top, bottom }: Box) => {
  const own = boxOf(foe)
  const wide = Math.min(own.right, right) - Math.max(own.left, left)
  const high = Math.min(own.bottom, bottom) - Math.max(own.top, top)
  return wide > 0 && high > 0 && wide * high > LOST * foe.width * foe.height
}

/** Whether one of the tiniest has nobody large right behind it, where nobody would see it. */
const isInTheOpen = (foe: Foe, run: Run): boolean => {
  const { swarm = 1, strikesTogether } = kindOf(foe.kind)
  if (swarm === 1 || strikesTogether || foe.moodSteps > PATIENCE) return true
  return !run.rooms[run.at].foes.some((other) => {
    if (other.kind === foe.kind) return false
    const parts = kindOf(other.kind).parts?.(other) ?? []
    return [boxOf(other), ...parts.map(({ box }) => box)].some((box) =>
      isLostIn(foe, box),
    )
  })
}

/** Those that a foe takes turns with. Neither what nobody sees nor what is held does. */
const othersThan = (foe: Foe, run: Run) =>
  run.rooms[run.at].foes.filter(
    (other) =>
      other !== foe &&
      // Two that wear one crown take turns by themselves.
      !(other.reign && foe.reign) &&
      other.heldSteps === 0 &&
      !isFree(other) &&
      isInSight(other, run),
  )

/** Whether the hunter is about in its own shape. Everybody else holds their breath. */
export const isAwed = (run: Run) =>
  isHere(run) && run.hunter !== null && !isBat(run.hunter.foe)

export const mayBegin = (foe: Foe, run: Run): boolean => {
  if (isAwed(run)) return false
  const others = othersThan(foe, run)
  const { boldness } = run.rooms[run.at]
  const apart = byBoldness(boldness, ...BEGINS_APART)
  const attacking = others.filter(
    (other) => isAttacking(other) && !isFollower(other),
  )
  const more = isLit(run, "fullHouse") ? 1 : 0
  if (attacking.length >= turnsIn(others.length + 1, boldness) + more)
    return false
  if (
    attacking.some(
      ({ kind, mood, moodSteps }) =>
        (kind === foe.kind && kindOf(kind).oneAtATime) ||
        (mood === "windup" && moodSteps < apart),
    )
  )
    return false
  if (standsInOne(foe, attacking)) return false
  // Whoever has waited longest is next, unless something has stopped it.
  return !others.some(
    (other) =>
      other.stunSteps === 0 &&
      other.waited > foe.waited + 1 &&
      !standsInOne(other, attacking),
  )
}

/** Whether another has just struck, or is just done, so that this one holds back. */
export const isTooSoon = (foe: Foe, run: Run) =>
  othersThan(foe, run).some(
    (other) =>
      other.id !== foe.bond?.mate &&
      (other.mood === "strike" || other.mood === "rest") &&
      // Two together have acted before all others in this step.
      other.moodSteps - (other.bond ? 1 : 0) <
        landsApart(run.rooms[run.at].boldness),
  )

/** Lets a foe do what it wants to in this step, if that is its turn. */
export const actInTurn = (foe: Foe, run: Run, act: FoeKind["act"]) => {
  const { mood, moodSteps, attack } = foe
  act(foe, run)
  if (isFree(foe)) return
  if (mood === "idle" && foe.mood === "windup") {
    if (!isInTheOpen({ ...foe, moodSteps }, run)) {
      // It has lost its place among those that wait, so nobody waits for it.
      Object.assign(foe, { mood, moodSteps, attack })
      foe.waited = 0
    } else if (mayBegin(foe, run)) foe.waited = 0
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
