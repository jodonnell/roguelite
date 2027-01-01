import { type Box, boxOf, overlaps } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { isStoneAt } from "@/src/sim/grid"
import type { Hero } from "@/src/sim/hero"
import {
  BREAK_PART,
  chargeBox,
  CRUSH_PART,
  fateOf,
  isCharging,
  isHeavy,
  isSmall,
  RAM_PART,
} from "@/src/sim/heroes/knacks/bell/charge"
import {
  DUCK_RISE,
  DUCK_WEIGHT,
  MIGHT,
  MOST_TOLLS,
  RING_WITHIN,
  TOLL_DAMAGE,
  TOLL_REACH,
} from "@/src/sim/heroes/knacks/bellguard"
import { PAID_PART, REELS_EDGE } from "@/src/sim/heroes/knacks/bell/payBack"
import type { Run } from "@/src/sim/state"
import { type Plan, TOLL } from "./plan"
import type { Shot } from "@/src/sim/shots"
import { boxesOf, kindOf } from "@/src/sim/stepFoes"
import { ownStats } from "@/src/sim/ringers"

/** What the bell itself does to a foe, and for how many steps that stops it. */
type Clang = Readonly<{ foe: Foe; damage: number; calm: number }>

/** What a bot thinks that the bellguard's bell will do. */
export type Bell = {
  readonly isReady: boolean
  duck: (t: number) => void
  step: (t: number) => void
  /** What a hit comes to, if he is in the bell, and how hard it was if it is paid back. */
  take: (
    t: number,
    isLight: boolean,
    owes: number,
  ) => { worth: number; isRung: boolean } | null
  /** For how many steps the ring keeps a foe still that is here now. */
  calms: (foe: Foe) => number
  /** By how much this blow is harder. */
  might: () => number
  /** How many times over a blow counts for a foe that reels. */
  edgeOn: (foe: Foe, t: number) => number
  /** And what it takes on top of that, as he pays back what he has caught. */
  pays: () => number
  spend: () => void
  /** What a toll or his charge does in this step. */
  clangs: (foes: readonly Foe[], t: number) => Clang[]
  /** What the light that he has by now will be worth, in health. */
  promise: () => number
  /** Whether the bell keeps this off him as he charges. */
  wardsOff: (foe: Foe) => boolean
  parries: (shot: Shot) => boolean
}

/** How soon it may duck, in steps. */
export const DUCKS = [0, 3, 7] as const
/** He is in the bell for so long, if nothing hits it. */
const DUCK_STEPS = 15
const CALM_STEPS = 60
const STEADY_WEIGHT = 5
const STEADY_CALM_STEPS = 26
const CALM_REACH = 240
/** What it is worth in health to ring, to be charged, and to stumble about. */
const RING_WORTH = 2
/** So much of a toll is hoped for, as the light may be lost before it comes to that. */
const HOPES = 0.7
/** And so much of what he owes, if he has not struck by then. */
const PAID_HOPES = 0.6
/** What it is worth to send back a shot. */
export const PARRY_WORTH = 3
const KNOCKED_WORTH = -14

/** How far ahead of a charge a wall is worth something. */
const WALL_WITHIN = 260
const CRUSHED_STEPS = 68
const PUSHED_STEPS = 30

/** Without light there is no toll, and he has only ducked. */
export const isTollInVain = ({ hero }: Run, p: Plan) =>
  p === TOLL && hero.knack?.of === "bellguard" && hero.knack.tolls === 0

/**
 * What so much light is worth to who keeps it, in health: each is a part of the toll with
 * all of it, so that one that is struck too soon is a waste.
 */
export const lightWorth = (run: Run, tolls: number) =>
  ((ownStats(run).damage * TOLL_DAMAGE[MOST_TOLLS]) / MOST_TOLLS) *
  tolls *
  HOPES

/** `hero` is the one that the bot thinks ahead with. */
export const bellIn = (run: Run, hero: Hero = run.hero): Bell | null => {
  const { knack } = run.hero
  if (knack?.of !== "bellguard") return null
  let tolls = knack.tolls
  let since = Infinity
  const asIf = { ...run, hero }
  const { grid } = run.rooms[run.at]
  const { damage } = ownStats(run)
  const isOwn = run.stats.ownAttack === "bellguard"
  let rammed: number[] = []
  let answers = knack.answers
  let { owed } = knack
  const isPaying = () => owed > 0 && (hero.move !== "swing" || hero.chain === 3)
  const isSpending = () =>
    !isOwn || (hero.move === "swing" && hero.chain === 3 && !answers)
  const isAhead = (x: number) => (x - hero.x) * hero.facing >= 0
  const hasWall = (foe: Foe) => {
    const y = foe.y - foe.height / 2
    for (let far = foe.width / 2; far < WALL_WITHIN; far += 30) {
      if (isStoneAt(grid, foe.x + hero.facing * far, y)) return true
    }
    return false
  }

  const strikeToll = (foes: readonly Foe[]): Clang[] => {
    const reach = TOLL_REACH[tolls]
    const y = hero.y - hero.height / 2
    const around: Box = {
      left: hero.x - reach,
      right: hero.x + reach,
      top: y - reach,
      bottom: y + reach,
    }
    const all = foes.filter((foe) =>
      boxesOf(foe).some((box) => overlaps(box, around)),
    )
    const hit = damage * TOLL_DAMAGE[tolls]
    tolls = 0
    hero.safeSteps = Math.max(hero.safeSteps, 16)
    return all.map((foe) => ({
      foe,
      damage: hit,
      calm: isHeavy(foe) ? STEADY_CALM_STEPS : CALM_STEPS,
    }))
  }

  const ram = (foes: readonly Foe[]): Clang[] => {
    if (hero.moveSteps === 0) rammed = []
    const box = chargeBox(hero)
    const clangs: Clang[] = []
    let isStopped = false
    for (const foe of foes) {
      if (rammed.includes(foe.id) || foe.safeSteps > 0) continue
      if (!boxesOf(foe).some((one) => overlaps(box, one))) continue
      const fate = fateOf(asIf, foe, tolls > 0)
      if (fate === "strikes") continue
      rammed.push(foe.id)
      const isBroken = fate === "broken"
      if (isBroken) tolls -= 1
      if (fate === "stops" || (isBroken && isHeavy(foe))) isStopped = true
      const isCrushed = !isHeavy(foe) && fate !== "stops" && hasWall(foe)
      const guards = kindOf(foe.kind).guards?.(foe, asIf, hero.facing)
      const part =
        (isBroken ? BREAK_PART : guards ? 0 : RAM_PART) +
        (isCrushed ? CRUSH_PART : 0)
      const calm = isHeavy(foe)
        ? 0
        : isCrushed || isBroken
          ? CRUSHED_STEPS
          : PUSHED_STEPS
      clangs.push({ foe, damage: damage * part, calm })
    }
    if (isStopped) {
      hero.move = "free"
      hero.vx = -hero.facing * 7
      hero.vy = -5
      hero.isGrounded = false
      hero.safeSteps = Math.max(hero.safeSteps, 10)
    }
    return clangs
  }

  const isReady = knack.bell === "worn" && knack.rest === 0
  return {
    isReady,
    duck(t) {
      if (!isReady || hero.move === "hurt") return
      since = t
      hero.move = "knack"
      hero.attackWait = 0
      hero.vy = Math.max(hero.vy, -DUCK_RISE)
      hero.isJumping = false
    },
    step(t) {
      if (hero.chain === 1 || (owed > 0 && hero.chain === 0)) {
        answers = false
        owed = 0
      }
      if (hero.move !== "knack" || since === Infinity) return
      if (t - since >= DUCK_STEPS) hero.move = "free"
      if (hero.isGrounded) hero.vx *= 0.8
      else hero.vy += DUCK_WEIGHT
    },
    take(t, isLight, owes) {
      if (hero.move !== "knack" || t < since) return null
      const isRung = t - since < RING_WITHIN
      hero.move = "free"
      hero.safeSteps = 12
      since = Infinity
      if (!isRung) return { worth: KNOCKED_WORTH, isRung }
      hero.chain = 2
      hero.chainLeft = 45
      answers = true
      owed = owes
      if (isLight) tolls = Math.min(MOST_TOLLS, tolls + 1)
      return { worth: RING_WORTH, isRung }
    },
    calms(foe) {
      const far = Math.hypot(hero.x - foe.x, hero.y - foe.y) - foe.width / 2
      if (far > CALM_REACH) return 0
      const isSteady = kindOf(foe.kind).weight >= STEADY_WEIGHT
      return isSteady ? STEADY_CALM_STEPS : CALM_STEPS
    },
    might: () => (isSpending() ? MIGHT[tolls] : 1),
    edgeOn: ({ id }, t) =>
      knack.reeling?.foe === id && run.step + t < knack.reeling.until
        ? REELS_EDGE
        : 1,
    pays: () => (isPaying() ? damage * PAID_PART * owed : 0),
    spend() {
      if (isPaying()) owed = 0
      if (isSpending()) tolls = 0
    },
    clangs(foes, t) {
      if (isCharging(asIf)) return ram(foes)
      if (hero.move !== "knack" || t < since || hero.attackWait === 0) return []
      if (tolls === 0 && t - since < DUCK_STEPS) {
        hero.attackWait = Math.max(hero.attackWait, 2)
        return []
      }
      hero.move = "free"
      since = Infinity
      if (tolls === 0) return []
      hero.attackWait = 0
      return strikeToll(foes)
    },
    promise: () =>
      lightWorth(run, tolls) + damage * PAID_PART * owed * PAID_HOPES,
    wardsOff: (foe) =>
      isCharging(asIf) && isAhead(foe.x) && foe.mood !== "strike",
    parries(shot) {
      if (!isCharging(asIf) || !isSmall(shot)) return false
      if (!overlaps(chargeBox(hero), boxOf(shot))) return false
      tolls = Math.min(MOST_TOLLS, tolls + 1)
      return true
    },
  }
}
