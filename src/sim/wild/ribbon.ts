import {
  boxOf,
  type Direction,
  holdStill,
  middleOf,
  moveBody,
  overlaps,
} from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { FOE_GRAVITY, setMood } from "@/src/sim/foes/foe"
import { wantsToTake } from "@/src/sim/hero"
import { holdersOf } from "@/src/sim/hunter/hunter"
import type { BlowKind } from "@/src/sim/heroes/knacks/knack"
import { hurtFoe } from "@/src/sim/hurt"
import { isWon, nextIdIn } from "@/src/sim/room"
import type { Shot } from "@/src/sim/shots"
import type { Room, Run } from "@/src/sim/state"
import { usualDamage } from "@/src/sim/stats"
import { harmsOf, keepInside, kindOf, natureOf } from "@/src/sim/stepFoes"
import { burst } from "@/src/sim/stepShots"
import { type Lesson, tellWild, type Wild } from "./wild"

/*
 * The last foe of a room doesn't fall: it kneels. Strike it once more, and it falls and
 * leaves its gold. Or take it along on a ribbon. It still wants to hit the hero, but what
 * it does hurts the other foes as well, and far more.
 */

/** So long is the ribbon before it pulls. */
export const RIBBON = 250
const PULL = 0.05
const MOST_PULL = 5
/** Through walls it is pulled after a while, and it is never further away than this. */
const STUCK = 40
const LONGEST = 900
/** The blow that made it kneel doesn't fell it as well. */
const KNEEL_SAFE = 45
/** From so near it can be tied. */
const TAKE_WITHIN = 210
/** In how many steps it flies how fast, by a dash and by a blow. */
const FLUNG_STEPS = 24
const FLUNG_SPEED = 27
const BATTED_STEPS = 20
const BATTED_SPEED = 25
const BATTED_UP = 7
/** It sees stars after a flight. */
const DIZZY = 14
const FURIOUS = 300
/** What its blow, its shot and its flight take, as parts of a blow of the hero. */
const BLOW = 2.5
const SHOT = 1.6
const FLIGHT = 1.5
/** Its blow reaches a little further around it for others than for the hero. */
const WIDER = 26
/** What its blows and shots do to the hero, as a part of what they did before. */
export const TAMED = 0.5

const TROT = 9

const isRibbon = ({ wild }: Run): Wild | null =>
  wild?.name === "ribbon" ? wild : null

const learn = (wild: Wild, lesson: Lesson) => {
  if (!wild.known.includes(lesson)) wild.known.push(lesson)
}

const canBeTied = ({ kind, isCopy, reign }: Foe) => {
  const { isBoss, isHollow, helps, splitsInto, byCandle } = kindOf(kind)
  return (
    !isBoss &&
    !isHollow &&
    !helps &&
    !splitsInto &&
    !byCandle &&
    !isCopy &&
    !reign
  )
}

const isLast = (room: Room, foe: Foe) =>
  holdersOf(room).every((one) => one === foe) &&
  !room.siege?.waves.length &&
  !room.siege?.coming.length

/** It would fall now. Tells whether it kneels instead, as it is the last of its room. */
export const kneels = (run: Run, foe: Foe): boolean => {
  const wild = isRibbon(run)
  const room = run.rooms[run.at]
  if (!wild || foe.isTied || !canBeTied(foe) || !isLast(room, foe)) return false
  foe.isTied = true
  foe.health = 1
  foe.safeSteps = KNEEL_SAFE
  foe.bond = null
  setMood(foe, "idle")
  wild.kneeling = foe
  const { x, y } = middleOf(foe)
  // The room is won, whatever becomes of this one.
  room.fallen.push({ x, y })
  room.color = 1
  tellWild(run, "kneels", { x, y })
  return true
}

/** Once it means to hit somebody, it heeds neither the ribbon nor a blow. */
const isBusy = ({ mood }: Foe) => mood === "windup" || mood === "strike"

const fling = (wild: Wild, foe: Foe, steps: number, vx: number, vy: number) => {
  Object.assign(foe, { vx, vy, stunSteps: 0, isGrounded: false })
  setMood(foe, "idle")
  wild.flungSteps = steps
  wild.struck = []
}

/**
 * A blow meets one that is tied, or kneels. On the ribbon it isn't hurt, but flies. Only a
 * blow that the hero means fells one that kneels. Tells whether that was all.
 */
export const batTied = (
  run: Run,
  foe: Foe,
  direction: Direction,
  kind: BlowKind,
): boolean => {
  const wild = isRibbon(run)
  if (!wild) return false
  const isBlow = kind === "swing" || kind === "plunge" || kind === "throw"
  if (wild.kneeling === foe) return !isBlow
  if (!isBlow || isBusy(foe) || isWon(run.rooms[run.at])) return true
  fling(wild, foe, BATTED_STEPS, direction * BATTED_SPEED, -BATTED_UP)
  run.freeze = Math.max(run.freeze, 4)
  learn(wild, "bat")
  tellWild(run, "bats", middleOf(foe))
  return true
}

/** Hurts all others that are in its way, each once. */
const hitOthers = (run: Run, wild: Wild, tied: Foe, part: number) => {
  const boxes = [boxOf(tied), ...harmsOf(tied)].map((box) => ({
    left: box.left - WIDER,
    right: box.right + WIDER,
    top: box.top - WIDER,
    bottom: box.bottom + WIDER,
  }))
  let hasHit = false
  for (const foe of run.rooms[run.at].foes) {
    if (foe.isTied || wild.struck.includes(foe.id)) continue
    if (!boxes.some((box) => overlaps(box, boxOf(foe)))) continue
    wild.struck.push(foe.id)
    const way = Math.abs(tied.vx) > 2 ? tied.vx : foe.x - tied.x
    const damage = usualDamage(run.stats) * part
    hurtFoe(run, foe, damage, way < 0 ? -1 : 1, { push: 1.6, isMighty: true })
    hasHit = true
  }
  return hasHit
}

/** Its shots hit whoever they meet. */
const hitWithShots = (run: Run) => {
  for (const shot of run.shots) {
    if (!shot.isOfTied || shot.isFriendly) continue
    const box = boxOf(shot)
    const foe = run.rooms[run.at].foes.find(
      (one) =>
        !one.isTied &&
        !shot.struck.includes(one.id) &&
        overlaps(box, boxOf(one)),
    )
    if (!foe) continue
    shot.struck.push(foe.id)
    const damage = usualDamage(run.stats) * SHOT
    hurtFoe(run, foe, damage, (shot.vx || foe.x - shot.x) < 0 ? -1 : 1, {
      isMighty: true,
    })
    tellWild(run, "hitsOthers", middleOf(foe))
    if (!shot.goesOn) burst(run, shot)
  }
}

/** Whatever it has just thrown is its own, and hurts the hero less than before. */
export const claimTied = (run: Run, before: readonly Shot[]) => {
  for (const shot of run.shots) {
    if (shot.isFriendly || shot.isOfTied || before.includes(shot)) continue
    shot.isOfTied = true
    shot.damage *= TAMED
  }
}

const fall = (run: Run, foe: Foe) => {
  const { grid, doors } = run.rooms[run.at]
  foe.vy = Math.min(20, foe.vy + FOE_GRAVITY)
  foe.hitWall = moveBody(foe, grid, false).hitWall
  keepInside(foe, grid, doors)
}

/**
 * Moves the one that is tied, or kneels. Tells whether that was all: if not, there is a
 * fight, and it goes for the hero as its kind does.
 */
export const stepTied = (run: Run, foe: Foe): boolean => {
  const wild = isRibbon(run)
  if (!wild) return false
  const { hero } = run
  const room = run.rooms[run.at]
  foe.safeSteps = Math.max(0, foe.safeSteps - 1)
  if (wild.kneeling === foe) {
    foe.vx *= 0.8
    fall(run, foe)
    return true
  }
  const flies = !!natureOf(foe).flies
  if (wild.flungSteps > 0) {
    foe.vy += FOE_GRAVITY * 0.5
    const { hitWall } = moveBody(foe, room.grid, true)
    keepInside(foe, room.grid, room.doors)
    if (hitWall) foe.vx *= -0.6
    return true
  }
  if (!isWon(room)) {
    // It has been waiting for this, and rests half as long.
    if (!isBusy(foe)) {
      foe.moodSteps += 1
      if (foe.isGrounded || flies) foe.facing = hero.x < foe.x ? -1 : 1
    }
    return false
  }
  // In peace it only trots after the hero, and sulks.
  setMood(foe, "idle")
  const away = hero.x - foe.x
  const isFar = Math.abs(away) > RIBBON * 0.55
  foe.facing = away < 0 ? -1 : 1
  foe.vx += ((isFar ? foe.facing * TROT : 0) - foe.vx) * 0.2
  if (!flies) {
    fall(run, foe)
    return true
  }
  const up = hero.y - 60 - foe.y
  foe.vy += (Math.max(-8, Math.min(8, up * 0.06)) - foe.vy) * 0.2
  moveBody(foe, room.grid, true)
  return true
}

const pull = (wild: Wild, run: Run, foe: Foe) => {
  const from = middleOf(foe)
  const to = middleOf(run.hero)
  const x = to.x - from.x
  const y = to.y - from.y
  const far = Math.hypot(x, y)
  const over = far - RIBBON
  if (over <= 0) {
    wild.stuckSteps = 0
    return
  }
  // It strikes where it means to, and is only pulled after that.
  if (isBusy(foe) && far < RIBBON * 2.5) return
  const force = Math.min(MOST_PULL, over * PULL)
  if (wild.flungSteps === 0) {
    foe.vx = foe.vx * 0.9 + (x / far) * force
    // A little up too, over what it stands before.
    foe.vy = foe.vy * 0.96 + (y / far) * force * 0.8
  } else {
    foe.vx += (x / far) * force * 0.5
  }
  wild.stuckSteps += 1
  if (wild.stuckSteps < STUCK && far < LONGEST) return
  // It is dragged, through whatever is between them.
  const part = Math.min(0.22, over / far)
  foe.x += x * part
  foe.y += y * part
  foe.vx *= 0.5
  foe.vy = 0
}

const tie = (run: Run, wild: Wild, foe: Foe) => {
  const room = run.rooms[run.at]
  // Whoever was on it until now is free, and off.
  if (wild.tied) {
    const old = wild.tied
    room.foes = room.foes.filter((one) => one !== old)
    const { x, y } = middleOf(old)
    run.events.push({ type: "burst", x, y, shot: "puff" })
  }
  wild.tied = foe
  wild.kneeling = null
  foe.health = kindOf(foe.kind).health
  learn(wild, "take")
  tellWild(run, "ties", middleOf(foe))
}

export const canTie = (run: Run): boolean => {
  const { wild, hero } = run
  const foe = wild?.kneeling
  return (
    !!foe &&
    foe.safeSteps === 0 &&
    Math.hypot(hero.x - foe.x, hero.y - foe.y) < TAKE_WITHIN
  )
}

/** It has come along through a door. */
const arrive = (run: Run, foe: Foe) => {
  const room = run.rooms[run.at]
  const { x, y, facing } = run.hero
  foe.id = nextIdIn(room)
  Object.assign(foe, { x: x - facing * 20, y: y - 4, vx: 0, vy: 0 })
  Object.assign(foe, { homeX: foe.x, homeY: foe.y, heldSteps: 0, stunSteps: 0 })
  setMood(foe, "idle")
  holdStill(foe)
  room.foes.push(foe)
}

export const stepRibbon = (run: Run, wild: Wild) => {
  const { hero } = run
  const room = run.rooms[run.at]
  if (wild.kneeling && !room.foes.includes(wild.kneeling)) wild.kneeling = null
  if (wild.kneeling && canTie(run) && wantsToTake(hero)) {
    hero.takeWait = 0
    tie(run, wild, wild.kneeling)
  }
  const { tied } = wild
  if (!tied) return
  if (!room.foes.includes(tied)) arrive(run, tied)
  const isFight = !isWon(room)
  const isDashing = hero.move === "dash" && hero.moveSteps <= 1 && !isBusy(tied)
  if (isFight && isDashing && wild.flungSteps < FLUNG_STEPS - 2) {
    const up = (hero.y - tied.y) / FLUNG_STEPS
    const vy = Math.max(-16, Math.min(12, up - 5))
    fling(wild, tied, FLUNG_STEPS, hero.facing * FLUNG_SPEED, vy)
    learn(wild, "dash")
    tellWild(run, "flings", middleOf(tied))
  }
  pull(wild, run, tied)
  hitWithShots(run)
  if (wild.flungSteps > 0) {
    wild.flungSteps -= 1
    if (hitOthers(run, wild, tied, FLIGHT)) {
      tellWild(run, "bowls", middleOf(tied))
    }
    if (wild.flungSteps === 0) {
      tied.stunSteps = DIZZY
      tied.vx *= 0.3
      // And then it is furious, and has waited for long enough.
      tied.moodSteps = FURIOUS
      tied.facing = hero.x < tied.x ? -1 : 1
      wild.struck = []
    }
    return
  }
  if (tied.mood !== "strike") wild.struck = []
  else if (isFight && hitOthers(run, wild, tied, BLOW)) {
    learn(wild, "lure")
    tellWild(run, "hitsOthers", middleOf(tied))
  }
}
