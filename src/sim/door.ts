import type { Box } from "./body"
import { startMove } from "./hero"
import type { Run } from "./state"
import type { Stats } from "./stats"
import { hitIn } from "./strike"

/*
 * A door that its bearer sets down, and comes out of again from wherever he is.
 * It is his weapon too: while it stands there, he has only its key to fight with.
 */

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
  /** What its bearer was with it, and what he is with the key. */
  before: Lent
  since: Lent
}

const MOST_TURNS = 5
/** Until the door can be used again: a press isn't to do both. */
const DOOR_REST = 10
const SAFE_STEPS = 24
/** A little up, so that he comes out over what is there. */
const HOP = 9

const BURST_REACH = 130
const REACH_PER_TURN = 18
const DAMAGE_PER_TURN = 0.3
const BURST_ABOVE = 60
const BURST_BELOW = 30

const withKey = (stats: Stats): Lent => ({
  damage: stats.damage * 0.45,
  push: stats.push * 0.45,
  reach: stats.reach * 0.86,
  windup: Math.max(1, Math.round(stats.windup * 0.4)),
  active: stats.active,
  recovery: Math.round(stats.recovery * 0.5),
  speed: stats.speed * 1.25,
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

const setDown = (run: Run) => {
  const { hero, stats } = run
  const { x, y } = hero
  const since = withKey(stats)
  const { damage, push, reach, windup, active, recovery, speed } = stats
  const before = { damage, push, reach, windup, active, recovery, speed }
  run.door = { x, y, age: 0, turns: 0, before, since }
  Object.assign(stats, since)
  run.events.push({ type: "doorSet", x, y })
}

/** Gives him the door back, and whatever else he has gained since stays his. */
export const takeDoor = (run: Run) => {
  const { door, stats } = run
  if (!door) return
  run.door = null
  for (const name of NAMES) {
    stats[name] += door.before[name] - door.since[name]
  }
}

const comeOut = (run: Run, { x, y, turns }: Door) => {
  const { hero, stats, events } = run
  takeDoor(run)
  Object.assign(hero, { x, y, wasX: x, wasY: y, vx: 0, vy: -HOP })
  hero.isGrounded = false
  hero.isJumping = false
  hero.airJumps = stats.airJumps
  hero.dashes = stats.dashes
  hero.safeSteps = Math.max(hero.safeSteps, SAFE_STEPS)
  hero.struck = []
  const reach = BURST_REACH + turns * REACH_PER_TURN
  events.push({ type: "doorBurst", x, y, reach, turns })
  const around: Box = {
    left: x - reach,
    right: x + reach,
    top: y - hero.height - BURST_ABOVE,
    bottom: y + BURST_BELOW,
  }
  const damage = stats.doorDamage * (1 + turns * DAMAGE_PER_TURN)
  hitIn(run, around, damage, "knack", (foe) => (foe.x < x ? -1 : 1))
}

/** Winds up the door, wherever it is, with each blow of the key that lands. */
export const turnKey = ({ door }: Run) => {
  if (door) door.turns = Math.min(MOST_TURNS, door.turns + 1)
}

export const stepDoor = (run: Run) => {
  const { hero, stats, door } = run
  if (stats.doorDamage === 0) return
  if (door) door.age += 1
  if (hero.move === "hurt" || run.ending === "fallen") {
    // A blow to him, and the lock springs back.
    if (door) door.turns = 0
    return
  }
  if (hero.spellWait === 0 || hero.spellRest > 0) return
  if (hero.move === "plunge" && !door) return
  hero.spellWait = 0
  hero.spellRest = DOOR_REST
  startMove(hero, "free")
  if (door) comeOut(run, door)
  else setDown(run)
}
