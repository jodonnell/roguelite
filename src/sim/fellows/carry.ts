import { type Direction, moveBody } from "@/src/sim/body"
import { CELL, ceilingAbove } from "@/src/sim/grid"
import { createHero, startMove } from "@/src/sim/hero"
import { statsOf } from "@/src/sim/ringers"
import { hurtFoe } from "@/src/sim/hurt"
import { createKnack } from "@/src/sim/knack"
import { draw, type Keeper, pick } from "@/src/sim/random"
import { placesIn, thingsIn } from "@/src/sim/stands"
import type { Run } from "@/src/sim/state"
import type { Foe } from "@/src/sim/foes/foe"
import type { Fellows, FellowsPlan, FellowsWhat, Sitter } from "./fellows"

/*
 * Who fell isn't dead: it sits in the next castle, and waits. Whoever walks up to it has it
 * on its shoulders. From there it looks the other way, and strikes at all that comes from
 * there. The next one stands on that one, and looks ahead again. Any hit throws all of
 * them off. Whoever is up there when the hero gets home, lives.
 */

/** How far from the hero the first of them sits. */
const NEAREST = 5 * CELL
const FURTHEST = 11 * CELL
/** From so far it calls, and from so near it climbs up. */
const CALLS_WITHIN = 11 * CELL
const CLIMBS_WITHIN = { x: 50, y: 110 }
/** It calls once the hero has looked around, and sooner in the rooms after the first. */
const LOOKS = { first: 90, later: 30 }
/** After a fall it has to catch its breath. */
const CATCHES_BREATH = 30
/** How high the first stands over the feet of the hero, and each after it on the last. */
const SHOULDERS = 108
const EACH_HIGHER = 92
/** So much of it has to be under the ceiling. */
const HEADROOM = 84
const CLIMB_STEPS = 12
const CLIMBS_BY = 0.34

/** How far its blows get, beside its own weapon. */
const LEAST_REACH = 130
const MOST_REACH = 190
const OVER = 250
const UNDER = 20
/** It is up there with one hand. */
const ITS_BLOW = 0.9
const RESTS = 62
/** It has to settle before its first blow. */
const SETTLES = 20
const PUSH = 1.2

const FLIES = { vx: 5, more: 2.5, up: 11 }
const FALLS_BY = 1

/** Which side it looks to: behind the hero, ahead, behind. */
const sideOf = ({ hero }: Run, at: number): Direction =>
  at % 2 === 0 ? (hero.facing > 0 ? -1 : 1) : hero.facing

const tell = (
  run: Run,
  what: FellowsWhat,
  { ringer, hero: { x, y, height } }: Sitter,
  at = 0,
  isWarning = false,
) =>
  run.events.push({
    type: "fellows",
    what,
    who: ringer,
    to: run.ringer,
    x,
    y: y - height,
    at,
    ...(isWarning && { isWarning }),
  })

/** The rooms where somebody can sit, the nearest first. */
const roomsFor = ({ castle, rooms }: Run): number[] =>
  castle.rooms
    .map(({ away }, room) => ({ away, room }))
    .filter(
      ({ room }) =>
        room !== castle.start &&
        room !== castle.boss &&
        room !== castle.lodger &&
        !rooms[room].siege,
    )
    .toSorted((a, b) => a.away - b.away)
    .map(({ room }) => room)

const placeIn = (run: Run, keeper: Keeper, room: number) => {
  const places = placesIn(run.rooms[room], thingsIn(run, room))
  if (places.length === 0) return null
  if (room !== run.at) return pick(keeper, places)
  // The first is seen at once, and is on the way.
  const { hero } = run
  const far = ({ x, y }: { x: number; y: number }) =>
    Math.abs(x - hero.x) + 4 * Math.abs(y - hero.y)
  const good = places.filter((one) => far(one) >= NEAREST)
  const near = good.filter((one) => far(one) <= FURTHEST)
  if (near.length > 0) return near[draw(keeper, near.length)]
  return good.toSorted((a, b) => far(a) - far(b))[0] ?? places[0]
}

export const placeSitters = (run: Run, { waiting }: FellowsPlan): Sitter[] => {
  const keeper = { random: (run.random ^ 0x1f_a7_11) >>> 0 }
  const rooms = [run.castle.start, ...roomsFor(run)]
  return waiting.flatMap(({ ringer, hopes }, i) => {
    const room = rooms[i]
    const place = room === undefined ? null : placeIn(run, keeper, room)
    if (!place) return []
    const stats = statsOf(ringer, run.levels)
    const hero = createHero(
      place.x,
      place.y,
      stats,
      createKnack(ringer.hero, stats),
    )
    hero.isGrounded = true
    hero.facing = place.x > run.hero.x ? -1 : 1
    return [
      {
        ringer,
        stats,
        hero,
        hopes,
        room,
        mood: "sits" as const,
        steps: CATCHES_BREATH,
        rest: 0,
        hasCalled: false,
      },
    ]
  })
}

const perchOf = (run: Run, at: number) => {
  const { hero, rooms } = run
  const up = SHOULDERS + at * EACH_HIGHER
  const roof = ceilingAbove(rooms[run.at].grid, hero.x, hero.y - CELL)
  // Under a low roof they all duck.
  const room = Math.max(CELL, hero.y - roof - HEADROOM)
  return { x: hero.x - hero.facing * 5, y: hero.y - Math.min(up, room) }
}

const isWithin = (run: Run, { stats }: Sitter, side: Direction, foe: Foe) => {
  const { hero } = run
  const gap = (foe.x - hero.x) * side - foe.width / 2
  const reach = Math.min(MOST_REACH, Math.max(LEAST_REACH, stats.reach))
  return (
    (foe.x - hero.x) * side > 0 &&
    gap < reach &&
    foe.y > hero.y - OVER &&
    foe.y - foe.height < hero.y + UNDER &&
    foe.safeSteps === 0 &&
    !foe.isAsleep
  )
}

/** Whom it strikes at: rather at who is about to strike. */
const targetOf = (run: Run, sitter: Sitter, at: number): Foe | undefined => {
  const side = sideOf(run, at)
  const near = (foe: Foe) =>
    Math.abs(foe.x - run.hero.x) - (foe.mood === "windup" ? 1000 : 0)
  return run.rooms[run.at].foes
    .filter((foe) => isWithin(run, sitter, side, foe))
    .toSorted((a, b) => near(a) - near(b))[0]
}

const fight = (run: Run, sitter: Sitter, at: number) => {
  const { hero, stats } = sitter
  sitter.rest = Math.max(0, sitter.rest - 1)
  if (hero.move === "swing") {
    hero.moveSteps += 1
    if (hero.moveSteps === stats.windup) {
      const side = hero.facing
      const foes = run.rooms[run.at].foes.filter((foe) =>
        isWithin(run, sitter, side, foe),
      )
      for (const foe of foes) {
        hurtFoe(run, foe, stats.damage * ITS_BLOW, side, { push: PUSH })
      }
    }
    if (hero.moveSteps < stats.windup + stats.active + stats.recovery) return
    startMove(hero, "free")
  }
  hero.facing = sideOf(run, at)
  if (sitter.rest > 0 || sitter.steps < SETTLES || run.homeward.ride) return
  const foe = targetOf(run, sitter, at)
  if (!foe) return
  sitter.rest = RESTS
  startMove(hero, "swing")
  hero.swings += 1
  tell(run, "strikes", sitter, at, foe.mood === "windup")
}

const ride = (run: Run, sitter: Sitter, at: number) => {
  const { hero } = sitter
  const perch = perchOf(run, at)
  const isNew = run.events.some(({ type }) => type === "room")
  const part = sitter.steps < CLIMB_STEPS ? CLIMBS_BY : 1
  const x = isNew ? perch.x : hero.x + (perch.x - hero.x) * part
  const y = isNew ? perch.y : hero.y + (perch.y - hero.y) * part
  Object.assign(hero, {
    wasX: isNew ? x : hero.x,
    wasY: isNew ? y : hero.y,
    x,
    y,
    vx: 0,
    vy: 0,
    isGrounded: true,
  })
  sitter.room = run.at
  if (!run.ending) fight(run, sitter, at)
}

/** All of them come down, each to another side. */
const throwOff = (run: Run, fellows: Fellows) => {
  fellows.riders.forEach((one, at) => {
    const sitter = fellows.sitters[one]
    const side = sideOf(run, at)
    startMove(sitter.hero, "hurt")
    Object.assign(sitter.hero, {
      vx: side * (FLIES.vx + at * FLIES.more),
      vy: -FLIES.up - at,
      isGrounded: false,
    })
    Object.assign(sitter, { mood: "flies", steps: 0 })
    tell(run, "thrown", sitter, at)
  })
  fellows.riders = []
}

const fly = (run: Run, sitter: Sitter) => {
  const { hero } = sitter
  const { grid } = run.rooms[sitter.room]
  hero.vy += FALLS_BY
  const { hitWall } = moveBody(hero, grid)
  if (hitWall) hero.vx *= -0.4
  const isOut = hero.y > grid.length * CELL + CELL
  // Nobody is lost down a hatch.
  if (isOut) Object.assign(hero, { x: run.hero.x, y: run.hero.y })
  if (!hero.isGrounded && !isOut) return
  hero.vx = 0
  startMove(hero, "free")
  Object.assign(sitter, { mood: "sits", steps: 0 })
}

const sit = (run: Run, fellows: Fellows, sitter: Sitter, one: number) => {
  const { hero } = sitter
  const waits = run.step < LOOKS.first ? LOOKS.first : LOOKS.later
  hero.wasX = hero.x
  hero.wasY = hero.y
  if (run.ending) return
  const x = run.hero.x - hero.x
  const y = run.hero.y - hero.y
  hero.facing = x < 0 ? -1 : 1
  if (
    !sitter.hasCalled &&
    sitter.steps > waits &&
    Math.abs(x) < CALLS_WITHIN &&
    Math.abs(y) < 6 * CELL
  ) {
    sitter.hasCalled = true
    tell(run, "calls", sitter)
  }
  const isNear = Math.abs(x) < CLIMBS_WITHIN.x && Math.abs(y) < CLIMBS_WITHIN.y
  if (!isNear || sitter.steps < CATCHES_BREATH) return
  Object.assign(sitter, { mood: "rides", steps: 0, rest: 0 })
  fellows.riders.push(one)
  tell(run, "climbs", sitter, fellows.riders.length - 1)
}

export const stepCarry = (run: Run, fellows: Fellows, isHurt: boolean) => {
  const isHoisted =
    run.ending !== null && run.ending !== "fallen" && run.endingSteps === 0
  const hasLeft = run.events.some(({ type }) => type === "room")
  if (isHurt) throwOff(run, fellows)
  fellows.sitters.forEach((sitter, one) => {
    sitter.steps += 1
    const isHere = sitter.room === run.at
    if (sitter.mood === "rides") {
      const at = fellows.riders.indexOf(one)
      ride(run, sitter, at)
      if (isHoisted) tell(run, "home", sitter, at)
    } else if (sitter.mood === "flies") {
      fly(run, sitter)
      if (hasLeft && !isHere) tell(run, "left", sitter)
    } else if (isHere) {
      if (hasLeft) sitter.steps = CATCHES_BREATH
      sit(run, fellows, sitter, one)
    }
  })
}
