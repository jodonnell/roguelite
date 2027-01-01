import { type Box, boxOf, middleOf, overlaps } from "@/src/sim/body"
import { daze, heftOf } from "@/src/sim/champions/bearing"
import { isAtTrick } from "@/src/sim/champions/champion"
import type { Foe } from "@/src/sim/foes/foe"
import { isStoneAt } from "@/src/sim/grid"
import { ownStats } from "@/src/sim/ringers"
import { type Hero, startMove } from "@/src/sim/hero"
import { hitIn } from "@/src/sim/hits"
import { hurtFoe } from "@/src/sim/hurt"
import type { Run } from "@/src/sim/state"
import { boxesOf, natureOf } from "@/src/sim/stepFoes"
import { burst, UNCUT } from "@/src/sim/stepShots"
import type { BellguardKnack } from "@/src/sim/heroes/knacks/bellguard"
import type { Harm } from "@/src/sim/heroes/knacks/knack"
import { gain, STEADY_WEIGHT, stun, tell } from "./light"

/*
 * The bellguard's charge, with the bell in front. It pushes foes along and into
 * walls, and catches small shots. A guard or a strike stops it, unless he has light to
 * spend: then the bell goes through. A great weight stops it too, but costs no light,
 * as there is nothing to break.
 */

/** How far before his body the bell is. */
const BELL_AHEAD = 36
/** What it does as a part of a blow: to push, to crush on a wall, and to break. */
export const RAM_PART = 0.25
export const CRUSH_PART = 1.5
export const BREAK_PART = 1.3
const RAM_PUSH = 0.5
const PUSHED_STEPS = 24
const CRUSHED_STEPS = 70
const BROKEN_STEPS = 80
/** The speed that a foe is pushed with to stay before the bell, at most. */
const PUSH_SPEED = 30
/** A stunned foe loses this in the step that follows. */
const PUSH_KEEPS = 0.86
/** He bounces off what stops him, and isn't hurt meanwhile. */
const STOPPED_SPEED = 7
const STOPPED_UP = 5
const STOPPED_SAFE_STEPS = 10
const CRUSH_FREEZE = 8
const BREAK_FREEZE = 9

export const isCharging = ({ hero, stats }: Run) =>
  hero.move === "dash" && stats.ownDash === "bellguard"

/** Where the bell is. */
export const chargeBox = (hero: Hero): Box => {
  const { top, bottom } = boxOf(hero)
  const front = hero.x + hero.facing * (hero.width / 2 + BELL_AHEAD)
  return {
    left: Math.min(hero.x, front),
    right: Math.max(hero.x, front),
    top,
    bottom,
  }
}

const isAhead = ({ x, facing }: Hero, at: number) => (at - x) * facing >= 0
export const isSmall = ({ look }: Run["shots"][number]) => !UNCUT.includes(look)

/** The bell gets through to it, but doesn't carry it off. */
export const isHeavy = (foe: Foe) =>
  heftOf(foe) >= STEADY_WEIGHT || isAtTrick(foe)

/** What keeps him from pushing a foe along, if anything does. */
const holdsOut = (run: Run, foe: Foe): "guard" | "strike" | "weight" | null => {
  if (foe.mood === "strike" && foe.stunSteps === 0) return "strike"
  const isGuarding =
    foe.heldSteps === 0 && natureOf(foe).guards?.(foe, run, run.hero.facing)
  if (isGuarding || foe.isWarded) return "guard"
  return isHeavy(foe) ? "weight" : null
}

const catchShots = (state: BellguardKnack, run: Run, box: Box) => {
  for (const shot of run.shots) {
    if (shot.isFriendly || !isSmall(shot)) continue
    if (!overlaps(box, boxOf(shot))) continue
    burst(run, shot)
    gain(state, run)
    tell(run, "parried", 0.1, middleOf(shot))
  }
}

const stop = ({ hero }: Run) => {
  startMove(hero, "free")
  hero.vx = -hero.facing * STOPPED_SPEED
  hero.vy = -STOPPED_UP
  hero.isGrounded = false
  hero.safeSteps = Math.max(hero.safeSteps, STOPPED_SAFE_STEPS)
}

/** Keeps those whom he pushes right before the bell, until there is a wall. */
const pushOn = (state: BellguardKnack, run: Run) => {
  const { hero } = run
  const { facing, x, width } = hero
  const { foes, grid } = run.rooms[run.at]
  let isAtWall = false
  for (const foe of foes) {
    if (!state.pushed.includes(foe.id) || !isAhead(hero, foe.x)) continue
    const edge = foe.x + facing * (foe.width / 2 + 6)
    if (foe.hitWall || isStoneAt(grid, edge, foe.y - foe.height / 2)) {
      isAtWall = true
      state.pushed = state.pushed.filter((id) => id !== foe.id)
      const damage = ownStats(run).damage * CRUSH_PART
      hurtFoe(run, foe, damage, facing, { kind: "knack", push: 0 })
      stun(foe, hero, CRUSHED_STEPS)
      foe.vx = 0
      run.freeze = Math.max(run.freeze, CRUSH_FREEZE)
      tell(run, "crushed", 0.4, { x: edge, y: foe.y - foe.height / 2 })
      continue
    }
    const place = x + facing * ((width + foe.width) / 2 + BELL_AHEAD / 2)
    const far = (place + hero.vx - foe.x) / PUSH_KEEPS
    // Whoever is farther ahead already is reached in time.
    if (far * facing > 0) foe.vx = facing * Math.min(PUSH_SPEED, far * facing)
    daze(foe, PUSHED_STEPS, "idle")
  }
  if (isAtWall) stop(run)
}

/**
 * What becomes of a foe that the bell meets: it is pushed along, broken through,
 * stops him, or strikes on and gets him.
 */
type Fate = "pushed" | "broken" | "stops" | "strikes"

export const fateOf = (run: Run, foe: Foe, hasLight: boolean): Fate => {
  const held = holdsOut(run, foe)
  if (!held) return "pushed"
  if (hasLight && held !== "weight") return "broken"
  return held === "strike" ? "strikes" : "stops"
}

const breakThrough = (state: BellguardKnack, run: Run, foe: Foe) => {
  state.tolls -= 1
  state.breaking.push(foe.id)
  run.freeze = Math.max(run.freeze, BREAK_FREEZE)
  tell(run, "broke", 0.5, middleOf(foe))
}

/** In each step of the charge: what the bell meets on its way. */
export const ram = (run: Run) => {
  const { hero } = run
  const state = hero.knack
  if (state?.of !== "bellguard") return
  if (hero.moveSteps === 0) {
    state.rammed = []
    state.pushed = []
  }
  const box = chargeBox(hero)
  catchShots(state, run, box)
  const met = run.rooms[run.at].foes.filter(
    (foe) =>
      foe.safeSteps === 0 &&
      !state.rammed.includes(foe.id) &&
      boxesOf(foe).some((one) => overlaps(box, one)),
  )
  let light = state.tolls
  const fates = new Map<Foe, Fate>()
  for (const foe of met) {
    const fate = fateOf(run, foe, light > 0)
    if (fate === "broken") light -= 1
    fates.set(foe, fate)
  }
  const { damage } = ownStats(run)
  const strikers = met.filter((foe) => fates.get(foe) === "strikes")
  const struck = [...state.rammed, ...strikers.map(({ id }) => id)]
  for (const [foe, fate] of fates) {
    if (fate === "broken") breakThrough(state, run, foe)
  }
  const damageTo = (foe: Foe) =>
    damage * (fates.get(foe) === "broken" ? BREAK_PART : RAM_PART)
  const how = { kind: "knack", struck, pushTo: () => RAM_PUSH } as const
  hitIn(run, box, damageTo, how)
  state.breaking = []
  state.rammed = struck.filter((id) => strikers.every((foe) => foe.id !== id))
  let isStopped = false
  for (const [foe, fate] of fates) {
    if (fate === "broken") stun(foe, hero, BROKEN_STEPS)
    if (fate === "stops" || (fate === "broken" && isHeavy(foe)))
      isStopped = true
    else if (fate !== "strikes") state.pushed.push(foe.id)
  }
  if (met.length > strikers.length) tell(run, "rammed", 0.15)
  if (isStopped) stop(run)
  else pushOn(state, run)
}

/** Whether the bell takes this for him as he charges. */
export const wardsOff = (
  state: BellguardKnack,
  run: Run,
  { by, fromX }: Harm,
): boolean => {
  const { hero } = run
  if (typeof by !== "object" || !isCharging(run) || !isAhead(hero, fromX))
    return false
  if ("foe" in by) return by.foe.mood !== "strike"
  if (!("shot" in by) || !isSmall(by.shot)) return false
  gain(state, run)
  tell(run, "parried", 0.1, middleOf(by.shot))
  return true
}
