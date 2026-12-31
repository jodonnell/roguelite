import { boxOf, type Direction } from "@/src/sim/body"
import { type Foe, setMood } from "@/src/sim/foes/foe"
import { CELL, cellAt, isThin } from "@/src/sim/grid"
import { startMove } from "@/src/sim/hero"
import { ownStats } from "@/src/sim/heirs"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { isHeavy } from "./heavy"
import {
  drop,
  farBetween,
  foeWith,
  type Knot,
  middleOf,
  type Pull,
  sewnFoes,
  tell,
  type Yarn,
} from "./yarn"

/** First the thread goes tight: that is seen before anybody flies. */
export const TIGHT_STEPS = 6
const LONGEST_STEPS = 34
const FOE_SPEED = 27
const HERO_SPEED = 29
const THROUGH_SPEED = 31
/** What a stunned foe keeps of its speed, and what makes it heavy. */
export const STUN_BRAKING = 0.86
const FOE_GRAVITY = 1.2
/** Foes that are this near to where they fly have met. */
const MET_WITHIN = 34
/** A foe that is fetched stops this far before her. */
const BEFORE_HER = 90
/** So far behind a foe she comes to a stop. */
const BEHIND_IT = 80
const MEET_DAMAGE = 1.3
const FETCH_DAMAGE = 0.5
const ARRIVE_DAMAGE = 1.2
/** For so long a foe that has flown lies there. */
const DAZED_STEPS = 34
const HOP = 13
/** She comes down onto a platform from this high above it. */
const LANDS_FROM = 14
const SAFE_STEPS = 14
/** She holds on for a moment where she has got to, and can jump from there. */
const HOLD_STEPS = 10
const STOPPED = 4

const isLight = (foe: Foe) => !isHeavy(foe)

/** Where foes that fly together meet: at a needle, at a heavy foe, or halfway. */
const meetingOf = (yarn: Yarn, foes: readonly Foe[]) => {
  const pin = yarn.knots.findLast(({ foe }) => foe === null)
  if (pin) return { x: pin.x, y: pin.y }
  const heavy = foes.find(isHeavy)
  if (heavy) return middleOf(heavy)
  const weights = foes.map(({ kind }) => kindOf(kind).weight)
  const all = weights.reduce((sum, weight) => sum + weight, 0)
  const mean = (axis: "x" | "y") =>
    foes.reduce((sum, foe, i) => sum + middleOf(foe)[axis] * weights[i], 0) /
    all
  return { x: mean("x"), y: mean("y") }
}

/** The top of the platform that a needle sticks in, if it is one. */
const platformAt = (run: Run, { x, y, foe }: Knot): number | null => {
  const row = Math.floor(y / CELL)
  const { grid } = run.rooms[run.at]
  const isThere =
    foe === null && isThin(cellAt(grid, Math.floor(x / CELL), row))
  return isThere ? row * CELL : null
}

/** Pulls at the thread. What flies depends on what is on it. */
export const tug = (run: Run, yarn: Yarn) => {
  const foes = sewnFoes(run, yarn)
  const last = yarn.knots.at(-1)
  if (!last) return
  const light = foes.filter(isLight)
  const { x, y } = last
  if (light.length === 0 && foes.length > 1) {
    const stirred = foes.filter((foe) => kindOf(foe.kind).isTugged?.(foe, run))
    if (stirred.length > 0) {
      letGo(yarn)
      tell(run, "meet", middleOf(stirred[0]))
      return
    }
  }
  if (light.length === 0) {
    const top = platformAt(run, last)
    const over = top === null ? y : top - run.hero.height / 2 - LANDS_FROM
    yarn.pull = { kind: "fly", steps: 0, x, y: over, foe: last.foe }
  } else if (yarn.knots.length === 1) {
    yarn.pull = { kind: "fetch", steps: 0, x, y, foe: last.foe }
  } else {
    const at = meetingOf(yarn, foes)
    yarn.pull = { kind: "gather", steps: 0, ...at, foe: null }
  }
  tell(run, "tug", { x, y })
}

/** Takes a foe through the air. It does nothing by itself meanwhile. */
const drag = (foe: Foe, to: { x: number; y: number }, speed: number) => {
  const at = middleOf(foe)
  const far = farBetween(at, to)
  const part = Math.min(1, speed / Math.max(1, far))
  const { flies } = kindOf(foe.kind)
  foe.stunSteps = Math.max(foe.stunSteps, 2)
  foe.vx = ((to.x - at.x) * part) / STUN_BRAKING
  const down = (to.y - at.y) * part
  foe.vy = flies ? down / STUN_BRAKING : down - FOE_GRAVITY
  // Over a step that is in its way.
  if (foe.hitWall && Math.abs(to.x - at.x) > MET_WITHIN) foe.vy = -HOP
}

const wayBetween = (from: number, to: number): Direction => (to < from ? -1 : 1)

/** It lies there for a moment, and has forgotten what it was about to do. */
export const daze = (foe: Foe) => {
  setMood(foe, "rest")
  foe.stunSteps = DAZED_STEPS
}

const letGo = (yarn: Yarn) => {
  yarn.knots.forEach((knot, i) => drop(yarn, knot, i % 2 ? 4 : -4))
  yarn.knots = []
  yarn.pull = null
}

const gather = (run: Run, yarn: Yarn, pull: Pull) => {
  const damage = ownStats(run).damage
  const foes = sewnFoes(run, yarn)
  const light = foes.filter(isLight)
  for (const foe of light) drag(foe, pull, FOE_SPEED)
  const hasMet = (foe: Foe) =>
    farBetween(middleOf(foe), pull) < MET_WITHIN + foe.width / 4
  const isOver = pull.steps >= LONGEST_STEPS + TIGHT_STEPS
  if (!isOver && !light.every(hasMet)) return
  letGo(yarn)
  const met = light.filter(hasMet)
  for (const foe of light) {
    const way = wayBetween(foe.x, pull.x)
    if (met.includes(foe))
      hurtFoe(run, foe, damage * MEET_DAMAGE, way, { kind: "knack" })
    foe.vx = -way * 2
    daze(foe)
  }
  // The more are flung at a heavy one, the more it feels it.
  for (const foe of foes.filter(isHeavy)) {
    if (met.length === 0) continue
    const way = wayBetween(run.hero.x, foe.x)
    hurtFoe(run, foe, damage * MEET_DAMAGE * met.length, way, { kind: "knack" })
  }
  if (met.length > 0) tell(run, "meet", pull)
}

const fetch = (run: Run, yarn: Yarn, pull: Pull) => {
  const { hero } = run
  const foe = foeWith(run, pull.foe)
  if (!foe) {
    yarn.pull = null
    return
  }
  const side = wayBetween(hero.x, foe.x)
  const to = {
    x: hero.x + side * (BEFORE_HER + foe.width / 2),
    y: hero.y - Math.max(foe.height / 2, 50),
  }
  drag(foe, to, FOE_SPEED)
  const isHere = Math.abs(foe.x - to.x) < MET_WITHIN
  if (!isHere && pull.steps < LONGEST_STEPS + TIGHT_STEPS) return
  // It comes with its yarn, which she takes back at once.
  yarn.balls += 1
  yarn.knots = []
  yarn.pull = null
  tell(run, "arrive", middleOf(foe))
  hurtFoe(run, foe, ownStats(run).damage * FETCH_DAMAGE, side < 0 ? 1 : -1, {
    kind: "knack",
  })
  foe.vx = 0
  daze(foe)
}

const faceTo = ({ hero }: Run, x: number) => {
  if (Math.abs(x - hero.x) > hero.width / 2) hero.facing = wayBetween(hero.x, x)
}

/** She has got to where she flew, and gives back what she needs to go on. */
const arrive = (run: Run, yarn: Yarn) => {
  const { hero, stats } = run
  // She has wound up the last of the thread on her way. The rest falls down.
  yarn.knots.pop()
  yarn.balls += 1
  letGo(yarn)
  startMove(hero, "free")
  hero.airJumps = stats.airJumps
  hero.dashes = stats.dashes
  tell(run, "arrive", middleOf(hero))
}

const nearestIn = (foe: Foe, { x, y }: { x: number; y: number }) => {
  const { left, right, top, bottom } = boxOf(foe)
  return {
    x: Math.max(left, Math.min(right, x)),
    y: Math.max(top, Math.min(bottom, y)),
  }
}

/** The last knot takes her there. */
const fly = (run: Run, yarn: Yarn, pull: Pull) => {
  const { hero } = run
  if (hero.move !== "knack") {
    if (hero.move === "hurt") return
    startMove(hero, "knack")
    faceTo(run, pull.x)
  }
  // Any other move lets go of the thread, and she keeps her speed.
  const hasLetGo =
    hero.jumpWait > 0 || hero.attackWait > 0 || hero.dashWait * hero.dashes > 0
  if (hasLetGo && hero.moveSteps > 2) {
    arrive(run, yarn)
    hero.coyote = 2
    return
  }
  const foe = foeWith(run, pull.foe)
  if (foe) Object.assign(pull, middleOf(foe))
  const at = middleOf(hero)
  const far = farBetween(at, pull)
  const flown = pull.steps - TIGHT_STEPS
  if (foe && farBetween(at, nearestIn(foe, at)) < BEFORE_HER) {
    const way = wayBetween(hero.x, foe.x)
    arrive(run, yarn)
    hero.vy = -HOP
    hero.vx = -way * 4
    hero.safeSteps = Math.max(hero.safeSteps, SAFE_STEPS)
    hurtFoe(run, foe, ownStats(run).damage * ARRIVE_DAMAGE, way, {
      kind: "knack",
    })
    return
  }
  const moved = Math.hypot(hero.x - hero.wasX, hero.y - hero.wasY)
  const isStopped = flown > 2 && moved < STOPPED
  if (far < HERO_SPEED || isStopped || flown > LONGEST_STEPS) {
    arrive(run, yarn)
    hero.coyote = HOLD_STEPS
    hero.vx *= 0.3
    hero.vy = Math.min(-4, hero.vy * 0.3)
    return
  }
  hero.vx = ((pull.x - at.x) / far) * HERO_SPEED
  hero.vy = ((pull.y - at.y) / far) * HERO_SPEED
}

/** Past the foe whose blow she has answered, along her own rapier. */
export const goThrough = (run: Run, yarn: Yarn, foe: Foe) => {
  const { hero } = run
  const x = foe.x + hero.facing * (foe.width / 2 + BEHIND_IT)
  yarn.pull = { kind: "through", steps: 0, x, y: hero.y, foe: foe.id }
  startMove(hero, "knack")
}

const through = (run: Run, yarn: Yarn, pull: Pull) => {
  const { hero } = run
  const isThere = (pull.x - hero.x) * hero.facing < THROUGH_SPEED
  const isStopped = pull.steps > 3 && Math.abs(hero.x - hero.wasX) < STOPPED
  if (isThere || isStopped || pull.steps > LONGEST_STEPS) {
    yarn.pull = null
    startMove(hero, "free")
    hero.vx = hero.facing * run.stats.speed
    hero.safeSteps = Math.max(hero.safeSteps, SAFE_STEPS)
    return
  }
  hero.vx = hero.facing * THROUGH_SPEED
  hero.vy = 0
}

const PULLS = { gather, fetch, fly, through }

export const stepPull = (run: Run, yarn: Yarn) => {
  const { pull } = yarn
  if (!pull) return
  pull.steps += 1
  if (pull.kind !== "through" && pull.steps <= TIGHT_STEPS) return
  PULLS[pull.kind](run, yarn, pull)
}
