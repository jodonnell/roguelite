import type { Box } from "@/src/sim/body"
import { floorUnder } from "@/src/sim/finds/harm"
import { startMove } from "@/src/sim/hero"
import { cutShots } from "@/src/sim/stepShots"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"
import { hitIn } from "@/src/sim/hits"
import {
  type Door,
  type DoorwardKnack,
  type Lent,
  type Place,
  tell,
} from "./door/door"
import { stepCome } from "./door/come"
import { HATCH_HOP, stepCork, stepFlung } from "./door/hatch"
import { breakOut, checkOut, stepKept, throwOut } from "./door/keep"
import { kindOfDoor } from "./door/kind"
import {
  canLetIn,
  guardBack,
  letIn,
  letShotsIn,
  stepGuests,
} from "./door/letIn"
import { stepShove } from "./door/shove"
import { ride, tryRide } from "./door/ride"
import { stepSlam } from "./door/slam"
import { MOST_TURNS, wind } from "./door/wind"
import type { Knack } from "./knack"

/*
 * With his door he is slow, strong and safe from behind, and shows whoever comes in
 * the way out. When he has set it down he is quick and bare, and has only its key: with
 * that he slams it from afar, which winds it up, and he comes out of it again from
 * wherever he is.
 */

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
/** It stops little when it lies on the floor. */
const HATCH_HEIGHT = 16

const BURST_REACH = 130
const REACH_PER_TURN = 18
/** What it does unwound, and what each turn adds, as parts of its damage. */
const DAMAGE_UNWOUND = 0.5
const DAMAGE_PER_TURN = 0.4
const BURST_ABOVE = 60
const BURST_BELOW = 30

/** By how much he is quicker without it. */
const LIGHTER = 1.62
const withoutDoor = (stats: Stats): Lent => ({
  speed: stats.speed * LIGHTER,
  weight: stats.weight / 2,
  dashes: stats.dashes + 1,
  jumpSpeed: stats.jumpSpeed * 1.02,
  airControl: stats.airControl * 1.8,
  gravity: stats.gravity * 0.75,
  dashRest: stats.dashRest * 0.6,
  steadiness: 0,
})

const NAMES = [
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
  const { speed, weight, dashes } = stats
  const { jumpSpeed, airControl, gravity, dashRest, steadiness } = stats
  return {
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

/** What he is without the door. How he strikes stays as it is. */
const lend = ({ stats }: Run): Pick<Door, "before" | "since" | "stats"> => {
  const before = lentOf(stats)
  const since = withoutDoor(stats)
  Object.assign(stats, since)
  return { before, since, stats }
}

const setDown = (state: DoorwardKnack, run: Run) => {
  const { x, y, isGrounded } = run.hero
  const { grid } = run.rooms[run.at]
  // A hatch lies on the floor. It doesn't hang in the air.
  const falls = kindOfDoor(run) === "hatch" && !isGrounded
  const foot = (falls && floorUnder(grid, x, y - 1)) || y
  const bare = {
    age: 0,
    turns: 0,
    turnRest: 0,
    slam: null,
    comes: null,
    shove: 0,
  }
  state.door = { x, y: foot, ...bare, ...lend(run) }
  tell(run, "set down", 0, run.hero)
}

/** Gives him the door back, and whatever else he has gained since stays his. */
/** With another weapon or another piece on, he has other stats already. */
const isAsBefore = (door: Door, { stats }: Run) => door.stats === stats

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

/** Where that is felt, and how much. */
export const burstBox = (
  { x, y }: Place,
  turns: number,
  height: number,
): Box => ({
  left: x - reachOf(turns),
  right: x + reachOf(turns),
  top: y - height - BURST_ABOVE,
  bottom: y + BURST_BELOW,
})
export const burstDamage = ({ doorDamage }: Readonly<Stats>, turns: number) =>
  doorDamage * (DAMAGE_UNWOUND + turns * DAMAGE_PER_TURN)

const comeOut = (state: DoorwardKnack, run: Run, { x, y, turns }: Door) => {
  const { hero, stats } = run
  // Whoever looks where he was sees him gone.
  tell(run, "leave", 0, hero)
  takeDoor(state, run)
  state.wasWound = turns === MOST_TURNS
  const hop = kindOfDoor(run) === "hatch" ? HATCH_HOP : HOP
  Object.assign(hero, { x, y, wasX: x, wasY: y, vx: 0, vy: -hop })
  hero.isGrounded = false
  hero.isJumping = false
  hero.airJumps = stats.airJumps
  hero.dashes = stats.dashes
  hero.spellRest = BURST_REST
  // Who only slips out of it is on his own.
  if (turns > 0) hero.safeSteps = Math.max(hero.safeSteps, SAFE_STEPS)
  hero.struck = []
  tell(run, `burst ${turns}`, 0.25 + turns * 0.08, { x, y })
  const around = burstBox({ x, y }, turns, hero.height)
  const damage = burstDamage(stats, turns)
  const lodgers = checkOut(state, run, { x, y })
  hitIn(run, around, () => damage, {
    kind: "knack",
    wayTo: (foe) => (foe.x < x ? -1 : 1),
  })
  throwOut(state, run, lodgers)
}

/**
 * In the air it can come under his feet as well, and he comes down on it: without that
 * he would have no answer to all that asks for one from above. What wound it up is lost.
 */
const takeUnder = (state: DoorwardKnack, run: Run, door: Door) => {
  const { hero } = run
  const isMeant = hero.held.down && hero.attackWait > 0 && hero.move === "free"
  if (!isMeant || hero.isGrounded || door.slam) return
  breakOut(state, run, door)
  tell(run, "leave", 0, door)
  takeDoor(state, run)
  tell(run, "under", 0, hero)
}

export const doorward: Knack<DoorwardKnack> = {
  create: () => ({
    of: "doorward",
    door: null,
    wasWound: false,
    guests: [],
    kept: [],
    flung: [],
    ride: null,
    cork: null,
  }),

  step(state, run) {
    const { hero } = run
    if (state.door) {
      const { door } = state
      door.age += 1
      door.turnRest = Math.max(0, door.turnRest - 1)
      if (!isAsBefore(door, run)) Object.assign(door, lend(run))
      takeUnder(state, run, door)
    }
    tryRide(state, run)
    letShotsIn(state, run)
    if (hero.spellWait === 0 || hero.spellRest > 0) return
    if (hero.move === "hurt" || (hero.move === "plunge" && !state.door)) return
    const { door } = state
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

  // What he has thrown before he came out winds up the door too.
  hit(state, run, blow) {
    const { kind } = blow
    const { door } = state
    if (canLetIn(state, run, blow)) letIn(state, run, blow.foe)
    if (!door || kind === "find" || kind === "knack") return
    wind(run, door)
  },

  takes: guardBack,

  // A blow to him, and the lock springs back.
  hurt(state, run) {
    const { door } = state
    if (door) breakOut(state, run, door)
    if (!door || door.turns === 0) return
    tell(run, `unwind ${door.turns}`, 0, door)
    door.turns = 0
  },

  // It is a door: what is thrown at it stays outside.
  after(state, run) {
    const { door } = state
    stepGuests(state, run)
    stepFlung(state, run)
    stepCork(state, run)
    if (!door) return
    stepShove(run, door)
    stepSlam(state, run, door)
    stepCome(run, door)
    stepKept(state, run, door)
    const { x, y } = door
    const count = run.shots.length
    cutShots(run, {
      left: x - DOOR_HALF,
      right: x + DOOR_HALF,
      top: y - (kindOfDoor(run) === "hatch" ? HATCH_HEIGHT : DOOR_HEIGHT),
      bottom: y,
    })
    if (run.shots.length < count) tell(run, "knock", 0, door)
  },

  enteredRoom(state, run) {
    takeDoor(state, run)
    Object.assign(state, { guests: [], kept: [], flung: [] })
    Object.assign(state, { ride: null, cork: null })
  },
}
