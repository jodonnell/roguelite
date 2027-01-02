import {
  goesDown,
  type Hero,
  isAsked,
  startBlow,
  startMove,
  startPlunge,
  tryAttack,
} from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"
import { quake, runOver } from "@/src/sim/juggernaut"
import type { Moving, Style } from "./style"

/*
 * The juggernaut: few blows, each of them an event. He holds his stone back for as
 * long as the key is held, and hardly anything stops him. He doesn't dash, but rolls,
 * and that winds the stone up as well: he rolls in, and brings it down.
 */

export type Stage = "shove" | "heave" | "quake"

/** What a shove takes of the time of a whole blow, and a full one more than that. */
const SHOVE_WINDUP = 0.35
const FULL_WINDUP = 2.5
/** However light his weapon is, he has to put his weight behind a quake. */
const LEAST_QUAKE = 24
/** What his stone takes of a hit while it is up. A hit doesn't get it down. */
const BRACED = 0.2
/** So far over his head the stone goes round, as it is as long as he is high. */
const OVERHEAD = 80
/** How fast he still walks while he waits, as a part of how fast others swing. */
const WADING = 1.7

const shoveSteps = ({ windup }: Stats) =>
  Math.max(1, Math.round(windup * SHOVE_WINDUP))

/** For how many steps he has to wait for a heave, and for a quake. */
export const waitsOf = (stats: Stats) => ({
  heave: Math.max(1, stats.windup - shoveSteps(stats)),
  // What is worth holding back by itself is full as soon as that is.
  quake:
    stats.chargeSteps ||
    Math.max(
      LEAST_QUAKE,
      Math.round(stats.windup * FULL_WINDUP) - shoveSteps(stats),
    ),
})

/** How far the stone is wound up, or was as he let go. */
export const stageOf = ({ charge }: Hero, stats: Stats): Stage => {
  const { heave, quake: full } = waitsOf(stats)
  return charge >= full ? "quake" : charge >= heave ? "heave" : "shove"
}

/** Whether he strikes with his own stone just now, and how. */
export const stageNow = ({ hero, stats }: Run): Stage | null =>
  stats.ownAttack === "miller" && hero.move === "swing"
    ? stageOf(hero, stats)
    : null

/** Whether he goes down with it, or has just come down, and it is as heavy as it gets. */
export const comesDownFull = ({ hero, stats }: Run): boolean =>
  stats.ownAttack === "miller" &&
  (hero.move === "plunge" || hero.hasSlammed) &&
  stageOf(hero, stats) === "quake"

/** Whether he holds his own stone back, and goes on with it in this step. */
export const isWaiting = (run: Run): boolean =>
  stageNow(run) !== null &&
  run.hero.held.attack &&
  run.hero.moveSteps <= shoveSteps(run.stats)

/** What he rests after a push, as a part of a whole blow. A full one tires him no more. */
const SHORT_REST = 0.85

/** A heave is what the stone does by itself, and he has to get his breath back. */
const BLOWS: Record<Stage, (stats: Stats) => Partial<Stats>> = {
  shove: ({ damage, push, reach, recovery }) => ({
    damage: damage * 0.35,
    push: push * 1.5,
    reach: reach * 0.75,
    active: 4,
    recovery: Math.round(recovery * SHORT_REST),
    hitFreeze: 4,
  }),
  heave: ({ recovery, over }) => ({
    recovery: Math.round(recovery * 2.2),
    over: Math.max(over, OVERHEAD),
  }),
  quake: ({ damage, push, recovery, chargeSteps, over }) => ({
    over: Math.max(over, OVERHEAD),
    // Whatever gets stronger by waiting has done so already.
    damage: damage * (chargeSteps > 0 ? 1 : 2.2),
    push: push * 2.2,
    active: 8,
    recovery: Math.round(recovery * SHORT_REST),
    lunge: 14,
    hitFreeze: 9,
  }),
}

/** All are let go as fast as a shove is, as he has waited before. */
const blowOf = (stage: Stage, stats: Stats): Partial<Stats> => ({
  ...BLOWS[stage](stats),
  windup: shoveSteps(stats),
})

const wayOf = ({ held }: Hero) => Number(held.right) - Number(held.left)

/** Even a plunge shakes the floor a little. */
const PLUNGE_SHAKES = 90

/** Down, with the stone as far up as it was: a heavy one comes down as heavy. */
const comeDown = (now: Moving) => {
  const { hero, stats } = now
  const { damage = stats.damage } = blowOf(stageOf(hero, stats), stats)
  startPlunge(now, {
    damage: Math.max(stats.damage, damage),
    slamReach: PLUNGE_SHAKES + stats.slamReach,
  })
}

const tellStage = ({ hero, stats, events }: Moving, before: Stage) => {
  const now = stageOf(hero, stats)
  if (now === before || now === "shove") return
  const { x, y } = hero
  const what = now === "quake" ? "full" : "wound"
  events.push({ type: "knack", hero: "miller", what, force: 0, x, y })
}

const wait = (moving: Moving) => {
  const { hero, stats } = moving
  const windup = shoveSteps(stats)
  if (hero.move !== "swing" || hero.moveSteps > windup) return
  const way = hero.aim || wayOf(hero)
  if (way !== 0) hero.facing = way > 0 ? 1 : -1
  // Whoever waits can still think of another way.
  if (hero.charge > 0) hero.isHigh = hero.held.up
  const before = stageOf(hero, stats)
  // What pecks by itself lets go by itself.
  const isLetGo = !hero.held.attack || (stats.repeats && before === "quake")
  if (hero.moveSteps === windup && !isLetGo) {
    hero.moveSteps -= 1
    hero.charge += 1
    tellStage(moving, before)
  }
  const isRaised = hero.moveSteps === windup && before !== "shove"
  if (isRaised && !hero.isGrounded && hero.held.down) {
    comeDown(moving)
    return
  }
  const speed = hero.isGrounded ? stats.speed * WADING : stats.speed
  const isWaiting = hero.moveSteps < windup
  const stage = stageOf(hero, stats)
  const steadiness = Math.max(stats.steadiness, BRACED)
  hero.blow = {
    ...blowOf(stage, stats),
    ...(isWaiting && { speed }),
    ...(isWaiting && stage !== "shove" && { steadiness }),
  }
}

/**
 * Somebody has hit him. If his stone was up, it is at its heaviest at once: the hit has
 * gone into it, and comes back with it. Tells whether it was.
 */
export const brace = (run: Run): boolean => {
  const { hero, stats } = run
  if (!isWaiting(run) || stageNow(run) === "shove") return false
  hero.charge = Math.max(hero.charge, waitsOf(stats).quake)
  return true
}

/**
 * What a roll has wound up is still in the stone for a moment after it. The knack is a new
 * one then, as whoever thinks ahead with a copy of the hero has that of the hero itself.
 */
const keepWound = (hero: Hero, rolledUp: number) => {
  const { knack } = hero
  if (knack?.of === "miller") hero.knack = { ...knack, rolledUp }
}

const press = (now: Moving) => {
  const { hero, stats } = now
  if (!isAsked(now) || hero.move !== "free") return
  const { knack } = hero
  const wound = knack?.of === "miller" ? knack.rolledUp : 0
  hero.charge = wound
  if (goesDown(now)) comeDown(now)
  else {
    startBlow(now, blowOf("shove", stats))
    hero.charge = wound
    hero.blow = blowOf(stageOf(hero, stats), stats)
  }
  if (wound > 0) keepWound(hero, 0)
}

/** What a roll begins with of its speed, and what it gathers in each step. */
const FIRST_PUSH = 0.7
const GATHERS = 0.35
/** What holding against it takes in each step, and when he gives in. */
const BRAKES = 0.85
const SLOWEST = 4
/** It goes on for so many times as long if the key is held. */
const LONGEST = 2.5
const HOP = 0.8
const STRIKES_FROM = 6
/** At this part of a roll that isn't held on to, the stone is as heavy as it gets. */
const WINDS_BY = 0.85

/** He bounces off what the stone can't get over. */
export const crash = ({ hero, events }: Pick<Moving, "hero" | "events">) => {
  const { x, y } = hero
  keepWound(hero, hero.charge)
  startMove(hero, "free")
  hero.vx = -hero.facing * 7
  hero.vy = -7
  hero.isGrounded = false
  hero.isJumping = false
  events.push({
    type: "knack",
    hero: "miller",
    what: "crash",
    force: 0.3,
    x,
    y,
  })
}

const roll = (now: Moving) => {
  const { hero, stats, events } = now
  const { dashSpeed, dashSteps, jumpSpeed } = stats
  const isFirst = hero.moveSteps === 1
  const before = isFirst ? "shove" : stageOf(hero, stats)
  const wound = hero.moveSteps / (dashSteps * WINDS_BY)
  const { quake: full } = waitsOf(stats)
  hero.charge = Math.min(full, Math.ceil(wound * full))
  tellStage(now, before)
  if (!isFirst && hero.vx === 0) {
    crash(now)
    return
  }
  const against = wayOf(hero) === -hero.facing
  const was = Math.max(
    hero.vx * hero.facing,
    isFirst ? dashSpeed * FIRST_PUSH : 0,
  )
  const speed = against ? was - BRAKES : Math.min(dashSpeed, was + GATHERS)
  hero.vx = hero.facing * speed
  if (hero.jumpWait > 0 && (hero.isGrounded || hero.coyote > 0)) {
    hero.vy = -jumpSpeed * HOP
    hero.jumpWait = 0
    hero.coyote = 0
    hero.isGrounded = false
    events.push({ type: "jump", x: hero.x, y: hero.y })
  }
  if (hero.attackWait > 0 && hero.moveSteps >= STRIKES_FROM) {
    keepWound(hero, hero.charge)
    startMove(hero, "free")
    tryAttack(now)
    return
  }
  const lasts = hero.held.dash ? dashSteps * LONGEST : dashSteps
  if (hero.moveSteps < lasts && speed >= SLOWEST) return
  keepWound(hero, hero.charge)
  startMove(hero, "free")
}

export const miller: Style = {
  attack: {
    press,
    during: wait,
    strike(run) {
      const { hero, stats } = run
      // Whoever has just sprung off the floor has shaken it as well.
      if (stageNow(run) !== "quake" || stats.way === "rollingPin") return
      // What goes up doesn't meet the floor.
      if (hero.isHigh) return
      if (hero.isGrounded || stats.vault > 0) quake(run)
    },
  },
  dash: {
    step: roll,
    falls: true,
    strike: (run) => runOver(run, () => crash(run)),
  },
}
