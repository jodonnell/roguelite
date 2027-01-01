import { boxOf, overlaps } from "@/src/sim/body"
import type { BlowKind } from "@/src/sim/heroes/knacks/knack"
import { startMove } from "@/src/sim/hero"
import { draw } from "@/src/sim/random"
import { openingOf } from "@/src/sim/revenge/revenge"
import type { Run } from "@/src/sim/state"
import { type Foe, type FoeKind, type Part, setMood } from "./foe"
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
  type Tall,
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
  2: ["shuts", "drops", "grabs"],
}
const KNOWN: Readonly<Record<number, readonly AttackName[]>> = {
  0: ["shuts", "grabs", "drops"],
  1: ["shuts", "grabs", "drops", "leans", "leans"],
  2: ["shuts", "shuts", "grabs", "drops", "leans", "leans"],
}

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
  return all.length > 0 ? all[draw(run, all.length)] : "drops"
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
const UNDER = { drawer: 70, lip: 190 }

/** So far ahead of one a blow still meets his cuff. */
const CUFF_REACH = 200

/** Whether this blow was the answer to what he is doing. */
const isAnswered = (foe: Foe, { hero }: Run, kind: BlowKind) => {
  const tall = tallOf(foe)
  const { attack, mood } = foe
  const { left, right, top, bottom } = boxOf(hero)
  if (attack === "shuts" && mood === "windup") {
    const under = tall.which === LIP ? UNDER.lip : UNDER.drawer
    const below = { left, right, top, bottom: bottom + under }
    return kind === "plunge" && overlaps(below, frontOf(tall, tall.which))
  }
  if (attack !== "grabs" || mood !== "strike" || !tall.sleeve) return false
  // Only who strikes at the cuff has answered it, and not who was at a lock just then.
  const ahead = {
    left: hero.facing > 0 ? left : left - CUFF_REACH,
    right: hero.facing > 0 ? right + CUFF_REACH : right,
    top,
    bottom,
  }
  return overlaps(ahead, cuffBox(tall.sleeve))
}

/** So fast he throws up whoever is on him as a storey is won, which is most of the way to the next lock. */
const THROW_SPEED = 31

/** Two locks are gone, and all that they kept shut shoots open, from below to the top. */
const burst = (foe: Foe, run: Run) => {
  const tall = tallOf(foe)
  const { storey, at, on } = tall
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
  if (on < 0) return
  hero.vy = -THROW_SPEED * Math.sqrt(run.stats.gravity)
  hero.isGrounded = false
  hero.isJumping = false
  hero.safeSteps = Math.max(hero.safeSteps, BURST_STEPS)
  startMove(hero, "free")
  run.events.push({ type: "tall", what: "throws", x: hero.x, y: hero.y })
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
  const left = tall.left.map((one, i) =>
    i === at ? (one - lost < NONE ? 0 : one - lost) : one,
  )
  foe.tall = { ...tall, left }
  foe.health = HEALTH * (left.reduce((sum, one) => sum + one, 0) - LEFT_AT_END)
  if (left[at] > 0) return
  const isWon = LOCKS.every((one, i) => one.storey !== storey || left[i] === 0)
  if (isWon) burst(foe, run)
  else coverLock(foe, run, at)
}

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
  const breath = Math.sin(run.step / 70) * 0.05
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
  counter: {
    isMet: ({ attack, mood }, kind) =>
      (attack === "shuts" && mood === "windup" && kind === "plunge") ||
      (attack === "grabs" && mood === "strike"),
    answer(foe, run, kind) {
      if (!isAnswered(foe, run, kind)) return
      const tall = tallOf(foe)
      const { which, stuck } = tall
      // His lip he keeps, whatever it costs him.
      if (foe.attack === "shuts" && which !== LIP) {
        foe.tall = { ...tall, stuck: [...stuck, which] }
      }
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
        foe.turns += 1
        set({ falls: [], ...ATTACKS[name].choose?.(tall, run) })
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
