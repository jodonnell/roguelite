import { sinOf } from "@/src/sim/angles"
import { type Box, boxOf, overlaps } from "@/src/sim/body"
import type { BlowKind } from "@/src/sim/heroes/knacks/knack"
import { CELL } from "@/src/sim/grid"
import { startMove } from "@/src/sim/hero"
import { openingOf } from "@/src/sim/revenge/revenge"
import type { Run } from "@/src/sim/state"
import { type Foe, type FoeKind, type Part, setMood } from "./foe"
import { opensFor } from "./opening"
import {
  ATTACKS,
  type AttackName,
  isAttack,
  isByHand,
  ownGoal,
  partsOfAttack,
  stretch,
} from "./tallboyarAttacks"
import {
  ASLEEP,
  cuffBox,
  isGaping,
  frontOf,
  stoodOn,
  LIP,
  lockBox,
  LOCKS,
  moveDrawers,
  nearestLock,
  type Sleeve,
  FLOORS,
  type Storey,
  type Tall,
  DRAWERS,
  tallOf,
} from "./tallboyarBody"

const HEALTH = 2300

/** He opens his eyes, one pair after the other, from the floor to his hat. */
export const WAKE_STEPS = 110
/** A lock has burst, and what it kept shut shoots open. */
export const BURST_STEPS = 46
/** So long he gasps once somebody has answered him, and all blows do more. */
const GASP_STEPS = 130
/** His hands are in a knot, or he has slapped himself: that takes him longer. */
const OWN_GOAL_STEPS = 170
/** After a row of attacks he is worn out by himself, and somebody may just have to get up there. */
const WORN_STEPS = 120
const GASP_SOFT = 1.6
/** So much of his health a slap in his own face costs him, but never the last of it. */
const SLAP_COSTS = HEALTH * 0.035
const SLAP_LEAVES = 1
/** Blows that take so much from him in a row make him reel. What was long ago counts less. */
const STAGGERS = HEALTH * 0.08
const FORGETS = STAGGERS / (60 * 7)
/** So far he tips over then. */
const REELS = 0.7
/** As he leans over, they do even more. */
const LEAN_SOFT = 2

const IDLE_STEPS = [34, 24, 16] as const

/**
 * What he does in each storey, over and over. At the first he has one hand for who climbs
 * him, at the second he comes with both and tries to shake them off, and at his head he
 * slaps at them as at a fly.
 */
const DOES: Readonly<Record<number, readonly AttackName[]>> = {
  0: ["grabs", "shuts"],
  1: ["claps", "leans", "claps", "shuts"],
  2: ["slaps", "leans", "slaps", "shuts"],
}
/** After so many in a row he is worn out. */
const TIRED_AFTER = [2, 3, 3] as const
/** So often in a row he may do the same. */
export const MOST_IN_A_ROW = 2
/** What he does to who is still below. A hand that is knotted there pulls them up. */
const BELOW: readonly AttackName[] = ["grabs", "claps"]
/** What he does instead if that makes no sense now. */
const ELSE: Readonly<Record<number, readonly AttackName[]>> = {
  0: ["grabs", "claps"],
  1: ["claps", "leans"],
  2: ["claps", "leans"],
}

/** A lock that would hold by less than this gives way: nobody has to come back for it. */
const CRUMB = 1 / 6 / 20
/** Less than this is nothing, as such parts never add up quite. */
const NONE = 1e-6
/** Of his three places to hit at the head, two are enough. */
const LEFT_AT_END = 1 / 6

const choose = (foe: Foe, run: Run, tall: Tall): AttackName => {
  const suits = (name: AttackName) =>
    (name !== foe.solo || tall.again < MOST_IN_A_ROW) &&
    (ATTACKS[name].suits?.(tall, run) ?? true)
  const recalled = openingOf(foe, run)
  if (recalled && isAttack(recalled) && suits(recalled)) return recalled
  const does = DOES[tall.storey]
  const isBelow = run.hero.y > FLOORS[tall.storey] + CELL
  const next = isBelow
    ? BELOW
    : [does[foe.turns % does.length], ...ELSE[tall.storey]]
  return next.find(suits) ?? BELOW[0]
}

type Told = "gasps" | "knots" | "slaps" | "reels" | "worn"

/** His breath is gone, and he does nothing for a while. */
const gasp = (foe: Foe, run: Run, what: Told = "gasps", steps = GASP_STEPS) => {
  const tall = tallOf(foe)
  foe.tall = {
    ...tall,
    gasps: steps,
    gaspsOf: steps,
    row: 0,
    ...stretch(tall, foe.attack),
  }
  foe.attack = "gasps"
  foe.felt = { lost: 0, was: foe.health }
  setMood(foe, "rest")
  const { x, y } = (isByHandOf(what) && tall.sleeve) || {
    x: foe.x,
    y: foe.y - foe.height / 2,
  }
  run.events.push({ type: "tall", what, x, y })
}
const isByHandOf = (what: Told) => what === "knots" || what === "slaps"

/** Enough blows in a row, and he tips away from them, whatever he is about to do. */
const feelBlows = (foe: Foe, run: Run) => {
  const { lost, was } = foe.felt ?? { lost: 0, was: foe.health }
  const tall = tallOf(foe)
  const isSpared = tall.gasps > 0 || foe.safeSteps > 0
  const now = lost + Math.max(0, was - foe.health) - FORGETS
  foe.felt = { lost: isSpared ? 0 : Math.max(0, now), was: foe.health }
  if (isSpared || now < STAGGERS) return
  gasp(foe, run, "reels")
  foe.tall = { ...tallOf(foe), lean: REELS * (run.hero.x < foe.x ? 1 : -1) }
}

/** So far under the feet his drawer still is as a plunge meets him, and his lip under his nose. */
const UNDER = { drawer: 70, cuff: 100, lip: 190 }

/** So far ahead of one a blow still meets his cuff. */
const CUFF_REACH = 200

/** Whether this blow was the answer to what he is doing. */
const isAnswered = (
  foe: Foe,
  { hero, shots }: Run,
  kind: BlowKind,
  at?: Box,
) => {
  const tall = tallOf(foe)
  const { attack, mood } = foe
  const { left, right, top, bottom } = boxOf(hero)
  // Who fights with what they throw has the same answers as all others.
  const isThrownInto = (box: Box) =>
    (!!at && overlaps(at, box)) ||
    shots.some((one) => one.isFriendly && overlaps(boxOf(one), box))
  if (attack === "shuts" && mood === "windup") {
    const under = tall.which === LIP ? UNDER.lip : UNDER.drawer
    const below = { left, right, top, bottom: bottom + under }
    const front = frontOf(tall, tall.which)
    if (kind === "plunge") return overlaps(below, front)
    return isThrownInto(front)
  }
  if (attack !== "grabs" || mood !== "strike" || !tall.sleeve) return false
  const cuff = cuffBox(tall.sleeve)
  if (kind === "shot" || at) return isThrownInto(cuff)
  // Whoever is over it and comes down on it has met it as well.
  const below = { left, right, top, bottom: bottom + UNDER.cuff }
  if (kind === "plunge" && overlaps(below, cuff)) return true
  // Only who strikes at the cuff has answered it, and not who was at a lock just then.
  const ahead = {
    left: hero.facing > 0 ? left : left - CUFF_REACH,
    right: hero.facing > 0 ? right + CUFF_REACH : right,
    top,
    bottom,
  }
  return overlaps(ahead, cuff)
}

/** He throws everybody as high, whatever they weigh: so much slower they get in each step. */
const THROW_SLOWS = 1.1
/** So far over the drawer onto which he throws them they come to rest. */
const THROWN_OVER = 90
const THROWN_ASIDE = 15

/** The lowest drawer of this storey that is next to the hero, and will be open. */
const nextDrawer = (storey: Storey, { hero }: Run) => {
  const all = DRAWERS.flatMap((one, i) => (one.storey === storey ? [i] : []))
  const lowest = Math.max(...all.map((i) => DRAWERS[i].y))
  const farTo = (i: number) =>
    Math.abs((DRAWERS[i].left + DRAWERS[i].right) / 2 - hero.x)
  return all
    .filter((i) => DRAWERS[i].y === lowest)
    .reduce((best, i) => (farTo(i) < farTo(best) ? i : best))
}

/** Nothing that is pressed meanwhile spoils it: whoever struck last still holds the key. */
const throwUp = (foe: Foe, { hero }: Run) => {
  const tall = tallOf(foe)
  const { throws } = tall
  if (!throws) return
  const vy = throws.vy + THROW_SLOWS
  const { left, right, y } = DRAWERS[throws.onto]
  const isThere = vy >= 0 || hero.y < y - THROWN_OVER
  foe.tall = { ...tall, throws: isThere ? null : { ...throws, vy } }
  // His cuff goes along, and hangs under that drawer in the end.
  if (throws.isPull && tall.sleeve) {
    const low = Math.max(hero.y, y + CELL)
    foe.tall = { ...foe.tall, sleeve: { ...tall.sleeve, y: low } }
  }
  const aside = (left + right) / 2 - hero.x
  if (hero.move !== "free") startMove(hero, "free")
  Object.assign(hero, {
    vy: isThere ? 0 : vy,
    vx: Math.max(-THROWN_ASIDE, Math.min(THROWN_ASIDE, aside * 0.12)),
    isGrounded: false,
    isJumping: false,
  })
}

/** The hero flies up to over this drawer. */
const sendUp = (foe: Foe, run: Run, onto: number, what: "throws" | "pulls") => {
  const { hero } = run
  const high = Math.max(0, hero.y - DRAWERS[onto].y + THROWN_OVER)
  const vy = -Math.sqrt(2 * THROW_SLOWS * high) - THROW_SLOWS
  foe.tall = { ...tallOf(foe), throws: { vy, onto, isPull: what === "pulls" } }
  run.events.push({ type: "tall", what, x: hero.x, y: hero.y })
}

/** From so near his sleeve takes along who has knotted it. */
const TAKES_WITHIN = 3.5 * CELL
/** Nothing hurts who is pulled up for so long. */
const PULLED_STEPS = 30

/**
 * He pulls his knotted sleeve back in, and with it whoever is at it, up to the lock that
 * is next. Who is there already stays.
 */
const pullUp = (foe: Foe, run: Run) => {
  const tall = tallOf(foe)
  const { hero } = run
  const { by } = LOCKS[tall.at]
  const isBelow = hero.y > DRAWERS[by].y + CELL
  const middle = hero.y - hero.height / 2
  const isAtIt =
    !!tall.sleeve && Math.abs(tall.sleeve.y - middle) < TAKES_WITHIN
  if (!isBelow || !isAtIt) return
  // His breath goes out of him, and the drawer springs open.
  foe.tall = { ...tall, shut: tall.shut.map((one, i) => (i === by ? 0 : one)) }
  hero.safeSteps = Math.max(hero.safeSteps, PULLED_STEPS)
  sendUp(foe, run, by, "pulls")
}

/** Two locks are gone, and all that they kept shut shoots open, from below to the top. */
const burst = (foe: Foe, run: Run) => {
  const tall = tallOf(foe)
  const { storey, at } = tall
  const { hero } = run
  foe.tall = {
    ...tall,
    storey: storey === 0 ? 1 : 2,
    cover: null,
    on: -1,
    gasps: 0,
    row: 0,
    ...stretch(tall, foe.attack),
  }
  foe.cracks += 1
  foe.turns = 0
  foe.attack = "burst"
  foe.safeSteps = BURST_STEPS
  setMood(foe, "idle")
  run.shots = run.shots.filter(({ isFriendly }) => isFriendly)
  const { x, y } = LOCKS[at]
  run.events.push({ type: "tall", what: "breaks", x, y })
  hero.safeSteps = Math.max(hero.safeSteps, BURST_STEPS + 20)
  sendUp(foe, run, nextDrawer(tallOf(foe).storey, run), "throws")
}

/** A lock that has had enough is covered by his other sleeve, or an eye swells shut. */
const coverLock = (foe: Foe, run: Run, lock: number) => {
  const tall = tallOf(foe)
  foe.tall = {
    ...tall,
    cover: tall.storey < 2 ? { lock, out: 0 } : null,
  }
  const { x, y } = LOCKS[lock]
  run.events.push({ type: "tall", what: "covers", x, y })
}

/** Whether all locks of this storey have had enough, and there is another one. */
const isStoreyWon = ({ left, storey }: Tall) =>
  storey < 2 && LOCKS.every((one, i) => one.storey !== storey || left[i] === 0)

/**
 * Takes what he has lost since the last step from the lock that it was struck at. What is
 * more than that one still holds goes on to the next, so that no blow is wasted.
 */
const settleLocks = (foe: Foe, run: Run) => {
  const tall = tallOf(foe)
  const whole = tall.left.reduce((sum, left) => sum + left, 0) - LEFT_AT_END
  const lost = whole - foe.health / HEALTH
  if (lost < NONE) return
  const { at } = tall
  const left = [...tall.left]
  const next = LOCKS.map((_, i) => i).filter((i) => i !== at)
  let more = lost
  for (const i of [at, ...next]) {
    const taken = Math.min(left[i], more)
    left[i] -= taken
    more -= taken
  }
  // The crumb that is all of him that is left holds, or he would fight on without health.
  const isLast = whole - tall.left[at] < NONE
  if (!isLast && left[at] < CRUMB) left[at] = 0
  foe.tall = { ...tall, left }
  foe.health = HEALTH * (left.reduce((sum, one) => sum + one, 0) - LEFT_AT_END)
  if (left[at] > 0) return
  if (!isStoreyWon(tallOf(foe))) coverLock(foe, run, at)
  while (isStoreyWon(tallOf(foe))) burst(foe, run)
}

/** He hits so many times as hard, the higher one has come. */
const FURY = [1, 1.1, 1.2]

const partsOf = (foe: Foe): Part[] => {
  const tall = tallOf(foe)
  const locks = LOCKS.flatMap(({ storey }, i): Part[] =>
    storey === tall.storey && tall.left[i] > 0
      ? [{ box: lockBox(tall, i), hurts: false }]
      : [],
  )
  return [...locks, ...partsOfAttack(foe)]
}

/** What is out of sight rests, and he never does: all of his hall is him. */
const NEAR = 250

/** His place is that of the lock which the hero is nearest to, or on the way there. */
const settle = (foe: Foe, run: Run) => {
  const tall = tallOf(foe)
  const at = nearestLock(tall, run)
  const { left, right, bottom } = lockBox(tall, at)
  foe.tall = { ...tall, at }
  Object.assign(foe, {
    x: (left + right) / 2,
    y: Math.max(bottom, run.hero.y - NEAR),
    width: LOCKS[at].width,
    height: LOCKS[at].height,
    vx: 0,
    vy: 0,
  })
  foe.facing = run.hero.x < foe.x ? -1 : 1
}

/** What goes on whatever he does: he breathes, and his sleeve goes slack again. */
const live = (foe: Foe, run: Run) => {
  const tall = moveDrawers(tallOf(foe))
  const isReaching = isByHand(foe.attack) && foe.mood !== "rest"
  const slacken = (hand: Sleeve | null) => {
    const holds = Math.max(0, (hand?.holds ?? 0) - 1)
    return hand && (isReaching || holds > 0) ? { ...hand, holds } : null
  }
  const isLeaning = foe.attack === "leans" && foe.mood !== "rest"
  const breath = sinOf(run.step / 70) * 0.05
  foe.tall = {
    ...tall,
    on: stoodOn(tall, run),
    gasps: Math.max(0, tall.gasps - 1),
    sleeve: slacken(tall.sleeve),
    other: slacken(tall.other),
    lean: isLeaning ? tall.lean : tall.lean + (breath - tall.lean) * 0.08,
  }
}

/**
 * A boss: a chest of drawers on a chest of drawers, which a family has added to for three
 * hundred years. He wears what was put into him. He is the way up his own hall, and tries
 * to shake off who climbs him.
 */
export const tallboyar: FoeKind = {
  name: "Tallboyar",
  mark: "C",
  width: LOCKS[0].width,
  height: LOCKS[0].height,
  health: HEALTH,
  weight: 1000,
  fury: ({ cracks }) => FURY[cracks],
  touch: 20,
  gold: 220,
  isBoss: true,
  flies: true,
  isHollow: true,
  isBodyHarmless: () => true,
  parts: partsOf,
  softness(foe) {
    const { gasps } = tallOf(foe)
    if (gasps > 0) return GASP_SOFT
    const isLeaning = foe.attack === "leans" && foe.mood === "windup"
    return isLeaning && isGaping(tallOf(foe)) ? LEAN_SOFT : 1
  },
  opening(foe) {
    const { attack, mood, moodSteps } = foe
    const { windupSteps } = ATTACKS.leans
    if (attack === "leans" && mood === "windup" && isGaping(tallOf(foe)))
      return opensFor(windupSteps - moodSteps, windupSteps)
    const { gasps, gaspsOf } = tallOf(foe)
    return opensFor(gasps, gaspsOf)
  },
  counter: {
    isMet: ({ attack, mood }, kind) =>
      (attack === "shuts" &&
        mood === "windup" &&
        (kind === "plunge" || kind === "shot")) ||
      (attack === "grabs" && mood === "strike"),
    answer(foe, run, kind, at) {
      if (!isAnswered(foe, run, kind, at)) return
      const tall = tallOf(foe)
      const { which, stuck } = tall
      // His lip he keeps, whatever it costs him.
      if (foe.attack === "shuts" && which !== LIP) {
        foe.tall = { ...tall, stuck: [...stuck, which] }
      }
      if (foe.attack === "grabs") pullUp(foe, run)
      gasp(foe, run)
    },
  },
  act(foe, run) {
    if (!foe.attack) {
      foe.attack = "wake"
      foe.tall = ASLEEP
    }
    if (foe.attack === "wake") foe.safeSteps = 2
    live(foe, run)
    settleLocks(foe, run)
    feelBlows(foe, run)
    throwUp(foe, run)
    settle(foe, run)
    const tall = tallOf(foe)
    const { storey } = tall
    const attack = isAttack(foe.attack) ? ATTACKS[foe.attack] : null
    const set = (part: Partial<Tall>) => {
      foe.tall = { ...tallOf(foe), ...part }
    }
    switch (foe.mood) {
      case "idle": {
        const steps =
          foe.attack === "wake"
            ? WAKE_STEPS
            : foe.attack === "burst"
              ? BURST_STEPS
              : IDLE_STEPS[storey]
        if (foe.moodSteps < steps) return
        const name = choose(foe, run, tall)
        const again = name === foe.solo ? tall.again + 1 : 1
        foe.attack = name
        foe.solo = name
        foe.turns += 1
        set({
          again,
          sleeve: null,
          other: null,
          row: tall.row + 1,
          ...ATTACKS[name].choose?.(tall, run),
        })
        setMood(foe, "windup")
        return
      }
      case "windup":
        set(attack?.gather?.(tall, run, foe.moodSteps) ?? {})
        if (foe.moodSteps >= (attack?.windupSteps ?? 0)) setMood(foe, "strike")
        return
      case "strike": {
        const next = attack?.strike(tall, run, foe.moodSteps) ?? null
        if (next) {
          set(next)
          return
        }
        const what = ownGoal(foe, run)
        if (what === "slaps") {
          foe.health = Math.max(SLAP_LEAVES, foe.health - SLAP_COSTS)
        }
        if (what) {
          gasp(foe, run, what, OWN_GOAL_STEPS)
          return
        }
        if (isByHand(foe.attack)) set(stretch(tall, foe.attack))
        setMood(foe, "rest")
        return
      }
      case "rest":
        if (tall.gasps > 0) return
        if (foe.moodSteps < (attack?.restSteps ?? 0)) return
        if (attack && tall.row >= TIRED_AFTER[storey]) {
          gasp(foe, run, "worn", WORN_STEPS)
        } else setMood(foe, "idle")
    }
  },
}
