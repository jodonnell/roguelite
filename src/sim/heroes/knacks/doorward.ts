import type { Box } from "@/src/sim/body"
import { startMove } from "@/src/sim/hero"
import { cutShots } from "@/src/sim/stepShots"
import type { Run } from "@/src/sim/state"
import type { Stats } from "@/src/sim/stats"
import { hitIn } from "@/src/sim/hits"
import type { WeaponName } from "@/src/sim/weapons"
import type { Knack } from "./knack"

/*
 * A door that its bearer sets down, and comes out of again from wherever he is.
 * It is his weapon too: while it stands there, he has only its key to fight with.
 */

type Place = Readonly<{ x: number; y: number }>

/** What a hero is otherwise at while the door is out of his hands. */
type Lent = Pick<
  Stats,
  "damage" | "push" | "reach" | "windup" | "active" | "recovery" | "speed"
>

/** A door that stands somewhere, or hangs in the air. */
export type Door = {
  /** The middle of its foot. */
  x: number
  y: number
  /** For how many steps it has stood there. */
  age: number
  /** How far it is wound up: once for each blow of the key that landed. */
  turns: number
  /** Steps until it can be turned again. */
  turnRest: number
  /** The weapon he has found, with which this was so. */
  weapon: WeaponName | null
  /** What its bearer was with it, and what he is with the key. */
  before: Lent
  since: Lent
}

export type DoorwardKnack = {
  of: "doorward"
  /** Where he has set it down, if he has. */
  door: Door | null
  /** It was wound up all the way when he last came out of it. */
  wasWound: boolean
}

export const MOST_TURNS = 5
/** Until the door can be used again: a press isn't to do both. */
const DOOR_REST = 10
const SAFE_STEPS = 24
/** A little up, so that he comes out over what is there. */
const HOP = 9
/** As much of the door as stops what is thrown. */
const DOOR_HALF = 36
const DOOR_HEIGHT = 128

const BURST_REACH = 130
const REACH_PER_TURN = 18
const DAMAGE_PER_TURN = 0.3
const BURST_ABOVE = 60
const BURST_BELOW = 30

/** By how much he is quicker without it. */
const LIGHTER = 1.25
/** All that comes this soon after a turn belongs to the same blow. */
const TURN_REST = 9

const withKey = (stats: Stats): Lent => ({
  damage: stats.damage * 0.45,
  push: stats.push * 0.45,
  reach: stats.reach * 0.86,
  windup: Math.max(1, Math.round(stats.windup * 0.4)),
  active: stats.active,
  recovery: Math.round(stats.recovery * 0.5),
  speed: stats.speed * LIGHTER,
})

const NAMES = [
  "damage",
  "push",
  "reach",
  "windup",
  "active",
  "recovery",
  "speed",
] as const

const tell = (run: Run, what: string, force: number, { x, y }: Place) => {
  run.events.push({ type: "knack", hero: "doorward", what, force, x, y })
}

const lentOf = (stats: Stats): Lent => {
  const { damage, push, reach, windup, active, recovery, speed } = stats
  return { damage, push, reach, windup, active, recovery, speed }
}

/** What he is without the door. A weapon that he found stays as it is. */
const lend = ({
  stats,
  weapon,
}: Run): Pick<Door, "before" | "since" | "weapon"> => {
  const before = lentOf(stats)
  const since = weapon
    ? { ...before, speed: stats.speed * LIGHTER }
    : withKey(stats)
  Object.assign(stats, since)
  return { before, since, weapon }
}

const setDown = (state: DoorwardKnack, run: Run) => {
  const { x, y } = run.hero
  state.door = { x, y, age: 0, turns: 0, turnRest: 0, ...lend(run) }
  tell(run, "set down", 0, run.hero)
}

/** Gives him the door back, and whatever else he has gained since stays his. */
const takeDoor = (state: DoorwardKnack, { stats, weapon }: Run) => {
  const { door } = state
  if (!door) return
  state.door = null
  // With another weapon, he has other stats already.
  if (door.weapon !== weapon) return
  for (const name of NAMES) {
    stats[name] += door.before[name] - door.since[name]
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
  hero.safeSteps = Math.max(hero.safeSteps, SAFE_STEPS)
  hero.struck = []
  const reach = reachOf(turns)
  tell(run, `burst ${turns}`, 0.25 + turns * 0.08, { x, y })
  const around: Box = {
    left: x - reach,
    right: x + reach,
    top: y - hero.height - BURST_ABOVE,
    bottom: y + BURST_BELOW,
  }
  const damage = stats.doorDamage * (1 + turns * DAMAGE_PER_TURN)
  hitIn(run, around, () => damage, {
    kind: "knack",
    wayTo: (foe) => (foe.x < x ? -1 : 1),
  })
}

export const doorward: Knack<DoorwardKnack> = {
  create: () => ({ of: "doorward", door: null, wasWound: false }),

  step(state, run) {
    const { hero } = run
    const { door } = state
    if (door) {
      door.age += 1
      door.turnRest = Math.max(0, door.turnRest - 1)
      if (door.weapon !== run.weapon) Object.assign(door, lend(run))
    }
    if (hero.spellWait === 0 || hero.spellRest > 0) return
    if (hero.move === "hurt" || (hero.move === "plunge" && !door)) return
    hero.spellWait = 0
    hero.spellRest = DOOR_REST
    startMove(hero, "free")
    if (door) comeOut(state, run, door)
    else setDown(state, run)
  },

  // Nothing keeps out a door that is wound up all the way.
  strike({ wasWound }, _, blow) {
    if (blow.kind === "knack" && wasWound) blow.isMighty = true
  },

  // Each blow of the key that lands winds up the door, wherever it is.
  hit({ door }, run, { kind }) {
    if (!door || kind === "other" || kind === "knack") return
    if (door.turnRest > 0 || door.turns === MOST_TURNS) return
    door.turns += 1
    door.turnRest = TURN_REST
    tell(run, `turn ${door.turns}`, 0, door)
  },

  // A blow to him, and the lock springs back.
  hurt({ door }, run) {
    if (!door || door.turns === 0) return
    tell(run, `unwind ${door.turns}`, 0, door)
    door.turns = 0
  },

  // It is a door: what is thrown at it stays outside.
  after({ door }, run) {
    if (!door) return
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

  enteredRoom: takeDoor,
}
