import { claimShots } from "@/src/sim/feller"
import { isLit } from "@/src/sim/candles/candles"
import { almanacFor } from "@/src/sim/almanac"
import { byBoldness } from "@/src/sim/climb"
import { isTurnOfFoes } from "@/src/sim/help"
import { type Foe, setMood } from "@/src/sim/foes/foe"
import { draw, pick } from "@/src/sim/random"
import { hasLooked, isInSight } from "@/src/sim/sight"
import type { Run } from "@/src/sim/state"
import { isRobbed } from "@/src/sim/trinkets/robbed"
import { isAwed, isTooSoon, mayBegin } from "@/src/sim/turns"
import { type PairName, pairs } from "./index"
import type { Pair } from "./pair"

/** Between two times that foes do something together, so that it stays special. */
const LEAST_REST = 200
const REST_VARIES = 160
/** Where foes are bold, it is only so much of that. */
const BOLD_REST = 0.45
/** Among more foes than this, two find each other sooner. */
const CROWD = 3
/** What is left of that rest in a castle that is full. */
const HOUSE_IS_FULL = 0.5
/** They have been at ease for so long before. */
const EASE_STEPS = 8
const STARTLED_STEPS = 18

const names = Object.keys(pairs) as PairName[]
const pairOf = (name: PairName): Pair => pairs[name]

/** A blow, a fling or a frame keeps it from doing its part. */
const isStopped = ({ stunSteps, heldSteps }: Foe) =>
  stunSteps > 0 || heldSteps > 0

const isAtEase = (foe: Foe) => {
  const { mood, moodSteps, reign, bond, purse } = foe
  return (
    mood === "idle" &&
    moodSteps > EASE_STEPS &&
    !isStopped(foe) &&
    purse === 0 &&
    !reign &&
    !bond
  )
}

/** Two of the foes here that can do something together now, by chance. */
const form = (run: Run) => {
  const { foes } = run.rooms[run.at]
  const ready = foes.filter(
    (foe) => isAtEase(foe) && !isRobbed(run, foe) && isInSight(foe, run),
  )
  if (ready.length < 2) return
  const teams = names.flatMap((pair) => {
    const { leads, mates, fits } = pairOf(pair)
    return ready
      .filter(({ kind }) => leads.includes(kind))
      .flatMap((lead) =>
        ready
          .filter((mate) => mate !== lead && mates.includes(mate.kind))
          .filter((mate) => fits({ lead, mate }, run))
          .map((mate) => ({ pair, lead, mate })),
      )
  })
  if (teams.length === 0) return
  const { pair, lead, mate } = pick(run, teams)
  lead.bond = { pair, mate: mate.id, isLead: true, beat: 0 }
  mate.bond = { pair, mate: lead.id, isLead: false, beat: 0 }
  // They ask for one turn, and that of the one who has waited longer.
  lead.waited = Math.max(lead.waited, mate.waited)
  mate.waited = 0
  for (const foe of [lead, mate]) {
    setMood(foe, "idle")
    foe.attack = pair
  }
}

const part = (run: Run, team: readonly Foe[]) => {
  for (const foe of team) {
    // What became of it by itself, such as a sock that was let go, it goes on with.
    if (foe.attack === foe.bond?.pair) foe.attack = ""
    foe.bond = null
    if (foe.mood !== "rest") setMood(foe, "idle")
  }
  const { length } = run.rooms[run.at].foes
  const wait = byBoldness(run.rooms[run.at].boldness, 1, BOLD_REST)
  const rest = (LEAST_REST + draw(run, REST_VARIES)) * wait
  const sooner = isLit(run, "fullHouse") ? HOUSE_IS_FULL : 1
  run.pairRest = Math.round(rest * Math.min(1, CROWD / length) * sooner)
}

/** Goes on with what two foes do together, or has two of them begin. */
export const stepPairs = (run: Run) => {
  if (!isTurnOfFoes(run)) return
  const { foes } = run.rooms[run.at]
  const bound = foes.filter(({ bond }) => bond)
  if (bound.length === 0) {
    run.pairRest = Math.max(0, run.pairRest - 1)
    const isKnown = almanacFor(run.gone, run.part).has("custom", "pairs")
    if (run.pairRest === 0 && !run.ending && isKnown && !isAwed(run)) form(run)
    return
  }
  const lead = bound.find(({ bond }) => bond?.isLead)
  const mate = bound.find(({ bond }) => !bond?.isLead)
  const name = (lead ?? mate)?.bond?.pair
  if (!name) return
  const pair = pairOf(name)
  if (!lead?.bond || !mate || isStopped(lead) || isStopped(mate)) {
    part(run, bound)
    // Both are startled by a blow that hits one.
    for (const foe of bound)
      foe.stunSteps = Math.max(foe.stunSteps, STARTLED_STEPS)
    pair.breaks?.({ lead, mate }, run)
    claimShots(run, bound)
    return
  }
  const { mood, moodSteps } = lead
  const strikes = bound.map((foe) => foe.strikes)
  const next = pair.act({ lead, mate }, run, lead.bond.beat)
  claimShots(run, bound)
  const isBeginning =
    lead.mood !== mood && (lead.mood === "windup" || lead.mood === "strike")
  if (isBeginning && !bound.every(hasLooked)) {
    bound.forEach((foe, i) => (foe.strikes = strikes[i]))
    part(run, bound)
    pair.breaks?.({ lead, mate }, run)
    return
  }
  const isEarly =
    lead.mood !== mood &&
    ((lead.mood === "windup" && !mayBegin(lead, run)) ||
      (lead.mood === "strike" && isTooSoon(lead, run)))
  if (isEarly) {
    // They wait for their turn, as one alone does: see `turns.ts`.
    const attacks = lead.mood
    for (const foe of [lead, mate]) {
      if (foe.mood === attacks) foe.mood = mood
      foe.moodSteps = moodSteps - 1
    }
    if (attacks === "windup") lead.waited += 1
    return
  }
  if (lead.mood !== "idle") lead.waited = 0
  if (next === "next") lead.bond.beat += 1
  if (next === "done") part(run, bound)
}
