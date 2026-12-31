import { type Box, boxOf, overlaps } from "@/src/sim/body"
import { startMove } from "@/src/sim/hero"
import { cutShots } from "@/src/sim/stepShots"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"
import { hitIn } from "@/src/sim/hits"
import { hurtFoe } from "@/src/sim/hurt"
import { type Door, type DoorwardKnack, type Lent, tell } from "./door/door"
import { canLetIn, guardBack, letIn, letShotsIn, stepGuest } from "./door/letIn"
import { ride, tryRide } from "./door/ride"
import type { Knack } from "./knack"

/*
 * With his door he is slow, strong and safe from behind, and shows whoever comes in
 * the way out. When he has set it down he is quick and bare, with only its key: that
 * winds it up from afar, and he comes out of it again from wherever he is.
 */

export const MOST_TURNS = 5
/** Until the door can be used again: a press isn't to do both. */
const DOOR_REST = 10
/** After a burst the hinges need longer. */
const BURST_REST = 50
const SAFE_STEPS = 24
/** A little up, so that he comes out over what is there. */
const HOP = 9
/** As much of the door as stops what is thrown. */
const DOOR_HALF = 36
const DOOR_HEIGHT = 128

/** So fast it has to come to be thrown back by the door. */
const SLAM_SPEED = 2
const SLAM_DAMAGE = 0.6
const SLAM_PUSH = 1.4

const BURST_REACH = 130
const REACH_PER_TURN = 18
/** What it does unwound, and what each turn adds, as parts of its damage. */
const DAMAGE_UNWOUND = 0.5
const DAMAGE_PER_TURN = 0.4
const BURST_ABOVE = 60
const BURST_BELOW = 30

/** By how much he is quicker without it. */
const LIGHTER = 1.62
/** All that comes this soon after a turn belongs to the same blow. */
const TURN_REST = 9

const withoutDoor = (stats: Stats) => ({
  speed: stats.speed * LIGHTER,
  weight: stats.weight / 2,
  dashes: stats.dashes + 1,
  jumpSpeed: stats.jumpSpeed * 1.02,
  airControl: stats.airControl * 1.8,
  gravity: stats.gravity * 0.75,
  dashRest: stats.dashRest * 0.6,
  steadiness: 0,
})

const withKey = (stats: Stats): Lent => ({
  damage: stats.damage * 0.34,
  push: stats.push * 0.7,
  reach: stats.reach * 0.86,
  windup: Math.max(1, Math.round(stats.windup * 0.3)),
  active: stats.active,
  recovery: Math.round(stats.recovery * 0.34),
  ...withoutDoor(stats),
})

const NAMES = [
  "damage",
  "push",
  "reach",
  "windup",
  "active",
  "recovery",
  "speed",
  "weight",
  "dashes",
  "jumpSpeed",
  "airControl",
  "gravity",
  "dashRest",
  "steadiness",
] as const

const lentOf = (stats: Stats): Lent => {
  const { damage, push, reach, windup, active, recovery } = stats
  const { speed, weight, dashes } = stats
  const { jumpSpeed, airControl, gravity, dashRest, steadiness } = stats
  return {
    damage,
    push,
    reach,
    windup,
    active,
    recovery,
    speed,
    weight,
    dashes,
    jumpSpeed,
    airControl,
    gravity,
    dashRest,
    steadiness,
  }
}

/** What he is without the door. A weapon that he found stays as it is. */
const lend = ({
  stats,
  weapon,
  gear: { worn },
}: Run): Pick<Door, "before" | "since" | "weapon" | "worn"> => {
  const before = lentOf(stats)
  const since = weapon ? { ...before, ...withoutDoor(stats) } : withKey(stats)
  Object.assign(stats, since)
  return { before, since, weapon, worn }
}

const setDown = (state: DoorwardKnack, run: Run) => {
  const { x, y } = run.hero
  state.door = { x, y, age: 0, turns: 0, turnRest: 0, ...lend(run) }
  tell(run, "set down", 0, run.hero)
}

/** Gives him the door back, and whatever else he has gained since stays his. */
/** With another weapon or another piece on, he has other stats already. */
const isAsBefore = (door: Door, { weapon, gear }: Run) =>
  door.weapon === weapon && door.worn === gear.worn

const takeDoor = (state: DoorwardKnack, run: Run) => {
  const { door } = state
  if (!door) return
  state.door = null
  if (!isAsBefore(door, run)) return
  for (const name of NAMES) {
    run.stats[name] += door.before[name] - door.since[name]
  }
}

/** How far to each side he bursts out, after so many turns. */
export const reachOf = (turns: number) => BURST_REACH + turns * REACH_PER_TURN

const comeOut = (state: DoorwardKnack, run: Run, { x, y, turns }: Door) => {
  const { hero, stats } = run
  // Whoever looks where he was sees him gone.
  tell(run, "leave", 0, hero)
  takeDoor(state, run)
  state.wasWound = turns === MOST_TURNS
  Object.assign(hero, { x, y, wasX: x, wasY: y, vx: 0, vy: -HOP })
  hero.isGrounded = false
  hero.isJumping = false
  hero.airJumps = stats.airJumps
  hero.dashes = stats.dashes
  hero.spellRest = BURST_REST
  // Who only slips out of it is on his own.
  if (turns > 0) hero.safeSteps = Math.max(hero.safeSteps, SAFE_STEPS)
  hero.struck = []
  const reach = reachOf(turns)
  tell(run, `burst ${turns}`, 0.25 + turns * 0.08, { x, y })
  const around: Box = {
    left: x - reach,
    right: x + reach,
    top: y - hero.height - BURST_ABOVE,
    bottom: y + BURST_BELOW,
  }
  const damage = stats.doorDamage * (DAMAGE_UNWOUND + turns * DAMAGE_PER_TURN)
  hitIn(run, around, () => damage, {
    kind: "knack",
    wayTo: (foe) => (foe.x < x ? -1 : 1),
  })
}

const wind = (run: Run, door: Door) => {
  if (door.turns === MOST_TURNS) return
  door.turns += 1
  door.turnRest = TURN_REST
  tell(run, `turn ${door.turns}`, 0, door)
}

/** Whoever is thrown against it is thrown back again, and winds it up. */
const slam = (run: Run, door: Door) => {
  const box: Box = {
    left: door.x - DOOR_HALF,
    right: door.x + DOOR_HALF,
    top: door.y - DOOR_HEIGHT,
    bottom: door.y,
  }
  const foe = run.rooms[run.at].foes.find(
    (one) =>
      one.stunSteps > 0 &&
      (door.x - one.x) * one.vx > 0 &&
      Math.abs(one.vx) > SLAM_SPEED &&
      overlaps(box, boxOf(one)),
  )
  if (!foe) return
  const damage = run.stats.doorDamage * SLAM_DAMAGE
  const back = foe.vx > 0 ? -1 : 1
  hurtFoe(run, foe, damage, back, { kind: "knack", push: SLAM_PUSH })
  tell(run, "slam", 0.15, door)
  if (door.turnRest === 0) wind(run, door)
}

export const doorward: Knack<DoorwardKnack> = {
  create: () => ({
    of: "doorward",
    door: null,
    wasWound: false,
    guest: null,
    ride: null,
  }),

  step(state, run) {
    const { hero } = run
    const { door } = state
    if (door) {
      door.age += 1
      door.turnRest = Math.max(0, door.turnRest - 1)
      if (!isAsBefore(door, run)) Object.assign(door, lend(run))
    }
    tryRide(state, run)
    letShotsIn(state, run)
    if (hero.spellWait === 0 || hero.spellRest > 0) return
    if (hero.move === "hurt" || (hero.move === "plunge" && !door)) return
    hero.spellWait = 0
    hero.spellRest = DOOR_REST
    startMove(hero, "free")
    if (door) comeOut(state, run, door)
    else setDown(state, run)
  },

  move: ride,

  strike(state, run, blow) {
    // Nothing keeps out a door that is wound up all the way.
    if (blow.kind === "knack" && state.wasWound) blow.isMighty = true
    if (canLetIn(state, run, blow))
      blow.direction = run.hero.facing > 0 ? -1 : 1
  },

  // Each blow of the key that lands winds up the door, wherever it is.
  hit(state, run, blow) {
    const { kind } = blow
    const { door } = state
    if (canLetIn(state, run, blow)) letIn(state, run, blow.foe)
    if (!door || kind === "find" || kind === "knack") return
    if (door.turnRest === 0) wind(run, door)
  },

  takes: guardBack,

  // A blow to him, and the lock springs back.
  hurt({ door }, run) {
    if (!door || door.turns === 0) return
    tell(run, `unwind ${door.turns}`, 0, door)
    door.turns = 0
  },

  // It is a door: what is thrown at it stays outside.
  after(state, run) {
    const { door } = state
    stepGuest(state, run)
    if (!door) return
    slam(run, door)
    const { x, y } = door
    const count = run.shots.length
    cutShots(run, {
      left: x - DOOR_HALF,
      right: x + DOOR_HALF,
      top: y - DOOR_HEIGHT,
      bottom: y,
    })
    if (run.shots.length < count) tell(run, "knock", 0, door)
  },

  enteredRoom(state, run) {
    takeDoor(state, run)
    state.guest = null
    state.ride = null
  },
}
