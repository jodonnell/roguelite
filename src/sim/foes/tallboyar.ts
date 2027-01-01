import { sinOf } from "@/src/sim/angles"
import { type Box, boxOf, overlaps } from "@/src/sim/body"
import type { BlowKind } from "@/src/sim/heroes/knacks/knack"
import { CELL } from "@/src/sim/grid"
import { startMove } from "@/src/sim/hero"
import { draw } from "@/src/sim/random"
import { openingOf } from "@/src/sim/revenge/revenge"
import type { Run } from "@/src/sim/state"
import { type Foe, type FoeKind, type Part, setMood } from "./foe"
import { opensFor } from "./opening"
import {
  ATTACKS,
  type AttackName,
  isAttack,
  partsOfAttack,
  stretch,
} from "./tallboyarAttacks"
import {
  ASLEEP,
  cuffBox,
  isOpenLock,
  frontOf,
  stoodOn,
  LIP,
  lockBox,
  LOCKS,
  moveDrawers,
  nearestLock,
  type Storey,
  type Tall,
  DRAWERS,
  tallOf,
} from "./tallboyarBody"

const HEALTH = 740

/** He opens his eyes, one pair after the other, from the floor to his hat. */
export const WAKE_STEPS = 110
/** A lock has burst, and what it kept shut shoots open. */
export const BURST_STEPS = 46
/** So long he gasps once somebody has answered him, and all blows do more. */
const GASP_STEPS = 80
const GASP_SOFT = 1.6
/** As he leans over, the lids of his locks swing wide open. */
const LEAN_SOFT = 2

const IDLE_STEPS = [34, 24, 16] as const

/** What he does first in each storey, one at a time. Then it is as he likes. */
const FRESH: Readonly<Record<number, readonly AttackName[]>> = {
  0: ["shuts", "grabs", "drops"],
  1: ["leans", "shuts", "grabs"],
  2: ["shuts", "leans", "grabs"],
}
const KNOWN: Readonly<Record<number, readonly AttackName[]>> = {
  0: ["shuts", "grabs"],
  1: ["shuts", "grabs", "leans", "leans"],
  2: ["shuts", "shuts", "grabs", "leans", "leans"],
}

/** A lock that would hold by less than this gives way: nobody has to come back for it. */
const CRUMB = 1 / 6 / 20
/** Less than this is nothing, as such parts never add up quite. */
const NONE = 1e-6
/** Of his three places to hit at the head, two are enough. */
const LEFT_AT_END = 1 / 6

const choose = (foe: Foe, run: Run, tall: Tall): AttackName => {
  const suits = (name: AttackName) => ATTACKS[name].suits?.(tall, run) ?? true
  const recalled = openingOf(foe, run)
  if (recalled && isAttack(recalled) && suits(recalled)) return recalled
  // Whoever stands on a drawer of his for long is soon to be rid of.
  if (foe.turns > 2 && foe.solo !== "shuts" && suits("shuts") && draw(run, 2))
    return "shuts"
  const fresh = FRESH[tall.storey][foe.turns]
  if (fresh && suits(fresh)) return fresh
  const all = KNOWN[tall.storey].filter(
    (name) => suits(name) && name !== foe.solo,
  )
  if (all.length > 0) return all[draw(run, all.length)]
  // Who stands on nothing of his has little to fear from a drawer, but all from mothballs.
  return tall.storey > 0 ? "leans" : "drops"
}

/** His breath is gone, and he does nothing for a while. */
const gasp = (foe: Foe, run: Run) => {
  const tall = tallOf(foe)
  foe.tall = { ...tall, gasps: GASP_STEPS, falls: [], ...stretch(tall) }
  foe.attack = "gasps"
  setMood(foe, "rest")
  run.events.push({
    type: "tall",
    what: "gasps",
    x: foe.x,
    y: foe.y - foe.height / 2,
  })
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
    falls: [],
    gasps: 0,
    ...stretch(tall),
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

/**
 * Takes what he has lost since the last step from the lock that it was struck at. None
 * gives more than it has, so there is always another one to get to.
 */
const settleLocks = (foe: Foe, run: Run) => {
  const tall = tallOf(foe)
  const whole = tall.left.reduce((sum, left) => sum + left, 0) - LEFT_AT_END
  const lost = whole - foe.health / HEALTH
  if (lost < NONE) return
  const { at, storey } = tall
  // The crumb that is all of him that is left holds, or he would fight on without health.
  const isLast = whole - tall.left[at] < NONE
  const crumb = isLast ? 0 : CRUMB
  const left = tall.left.map((one, i) =>
    i === at ? (one - lost < crumb ? 0 : one - lost) : one,
  )
  foe.tall = { ...tall, left }
  foe.health = HEALTH * (left.reduce((sum, one) => sum + one, 0) - LEFT_AT_END)
  if (left[at] > 0) return
  const isWon = LOCKS.every((one, i) => one.storey !== storey || left[i] === 0)
  if (isWon) burst(foe, run)
  else coverLock(foe, run, at)
}

/** He hits so many times as hard, the higher one has come. */
const FURY = [1, 1.25, 1.5]

/** His lids are shut but for where somebody stands, and as he bursts or wakes. */
const isShut = (foe: Foe) => {
  const tall = tallOf(foe)
  const isBusy = foe.attack === "wake" || foe.attack === "burst"
  return isBusy || !isOpenLock(tall, tall.at)
}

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
  const { sleeve } = tall
  const holds = Math.max(0, (sleeve?.holds ?? 0) - 1)
  const isGrabbing = foe.attack === "grabs" && foe.mood !== "rest"
  const isLeaning = foe.attack === "leans" && foe.mood !== "rest"
  const breath = sinOf(run.step / 70) * 0.05
  foe.tall = {
    ...tall,
    on: stoodOn(tall, run),
    gasps: Math.max(0, tall.gasps - 1),
    sleeve: sleeve && (isGrabbing || holds > 0) ? { ...sleeve, holds } : null,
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
  touch: 34,
  gold: 220,
  isBoss: true,
  flies: true,
  isHollow: true,
  isStone: true,
  isBodyHarmless: () => true,
  parts: partsOf,
  guards: isShut,
  isOutOfReach: isShut,
  yields: (foe) => (isShut(foe) ? 0.02 : 1),
  softness(foe) {
    const { gasps } = tallOf(foe)
    if (gasps > 0) return GASP_SOFT
    return foe.attack === "leans" && foe.mood === "windup" ? LEAN_SOFT : 1
  },
  // He leans over with his lids open too, but something comes down then.
  opening: (foe) => opensFor(tallOf(foe).gasps, GASP_STEPS),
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
    live(foe, run)
    settleLocks(foe, run)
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
        foe.attack = name
        foe.solo = name
        set({ falls: [], ...ATTACKS[name].choose?.(tall, run) })
        // The first time he only leans, so that one learns what that is.
        if (name === "leans" && storey === 1 && foe.turns === 0)
          set({ falls: [] })
        foe.turns += 1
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
        set({ falls: [], ...(foe.attack === "grabs" && stretch(tall)) })
        setMood(foe, "rest")
        return
      }
      case "rest":
        if (tall.gasps > 0) return
        if (foe.moodSteps >= (attack?.restSteps ?? 0)) setMood(foe, "idle")
    }
  },
}
