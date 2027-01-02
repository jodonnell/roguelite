import { clamp } from "@/src/sim/between"
import { isLedgeAhead } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { landsApart, mayBegin } from "@/src/sim/turns"
import {
  type Foe,
  type FoeKind,
  type Part,
  setMood,
  turnToHero,
  wayToHero,
} from "./foe"

/** It has legs for no more than this, and some of a swarm are always ahead. */
const SCURRY_SPEED = 3
const QUICKER = 0.45
/** They see from afar, but only jump from near. */
const NOTICES = 13 * CELL
const JUMPS_FROM = 3.2 * CELL
/** The first of them stands so near, and each of the others behind the one before it. */
const CROWDS = 1.3 * CELL
const APART = 1.15
const IDLE_STEPS = 46
/**
 * When it does what as it winds up: it starts, throws its mouth open, holds it open, and
 * rings like a typewriter at the end of a line. Then it leaps to where the hero was.
 */
export const WINDUP = { gathers: 9, holds: 26, rings: 50, leaps: 62 } as const
/** Its teeth are stuck in the floor. It tugs, and comes off in the end. */
export const REST = { tugs: 20, pops: 62, stands: 76 } as const
const UP = 10.5
const MOST_ACROSS = 7
const FLIGHT_STEPS = 18
/** Friends as near as this do as one of them does. */
const JOINS = 6 * CELL

/** As many letters as there are pictures of. */
export const LETTERS = ["a", "b", "i"] as const

/** Which letter it is. */
export const letterOf = ({ id }: Pick<Foe, "id">) =>
  LETTERS[id % LETTERS.length]

const friendsOf = (foe: Foe, run: Run) =>
  run.rooms[run.at].foes.filter(
    (other) => other !== foe && other.kind === foe.kind,
  )

/** Whether another one has rung and hasn't landed yet: each of them is to be seen. */
const isNotItsTurn = (foe: Foe, run: Run) =>
  friendsOf(foe, run).some(({ mood, moodSteps }) => {
    if (mood === "strike") return true
    if (mood === "windup") return moodSteps >= WINDUP.rings
    const then = moodSteps + WINDUP.leaps - WINDUP.rings
    return mood === "rest" && then <= landsApart(run.rooms[run.at].boldness)
  })

/** What all of them do with the one that opens its mouth. */
const joinIn = (foe: Foe, run: Run) => {
  const leader = friendsOf(foe, run)
    .filter(({ mood, x, y }) => {
      const isNear = Math.abs(x - foe.x) < JOINS && Math.abs(y - foe.y) < CELL
      return mood === "windup" && isNear
    })
    .toSorted((a, b) => b.moodSteps - a.moodSteps)[0]
  const since = leader?.moodSteps ?? 0
  foe.attack =
    since >= WINDUP.rings ? "ducks" : since >= WINDUP.gathers ? "leans" : ""
}

const tell = ({ kind, x, y }: Foe, { events }: Run, what: "rings" | "pops") =>
  events.push({ type: "antic", foe: kind, what, x, y })

const windUp = (foe: Foe, run: Run) => {
  if (foe.moodSteps < WINDUP.rings) {
    turnToHero(foe, run)
  } else if (foe.moodSteps === WINDUP.rings) {
    if (isNotItsTurn(foe, run)) {
      foe.moodSteps -= 1
      return
    }
    const { x } = wayToHero(foe, run)
    foe.aimX = clamp(x / FLIGHT_STEPS, -MOST_ACROSS, MOST_ACROSS)
    tell(foe, run, "rings")
  } else if (foe.moodSteps >= WINDUP.leaps) setMood(foe, "strike")
}

/** They stand in line, as in a word. Of two at one place, one is the first. */
const isRightBefore = (other: Foe, foe: Foe) => {
  const ahead = (other.x - foe.x) * foe.facing
  const isFirst = ahead > 0 || (ahead === 0 && other.id < foe.id)
  return (
    isFirst &&
    ahead < foe.width * APART &&
    Math.abs(other.y - foe.y) < foe.height
  )
}

const scurry = (foe: Foe, run: Run) => {
  const { x, y, distance } = wayToHero(foe, run)
  if (distance > NOTICES || Math.abs(y) > 3 * CELL) return
  const { grid } = run.rooms[run.at]
  if (Math.abs(x) < CROWDS || isLedgeAhead(foe, grid, foe.facing)) return
  if (friendsOf(foe, run).some((other) => isRightBefore(other, foe))) return
  foe.vx = foe.facing * (SCURRY_SPEED + (foe.id % 3) * QUICKER)
}

/** How far all of it reaches as it does this, as parts of how wide and high it is. */
const REACHES = {
  idle: { behind: 0.95, ahead: 0.5, up: 1.15 },
  windup: { behind: 1.3, ahead: 0.6, up: 1.65 },
  strike: { behind: 1.1, ahead: 0.5, up: 1.3 },
  rest: { behind: 0.95, ahead: 0.7, up: 1.35 },
} as const

/**
 * Its flourish behind it, and its mouth, which stands open far above it as it winds up. All
 * of that can be hit, and harms nobody.
 */
const fringeOf = (foe: Foe): readonly Part[] => {
  const { mood, x, y, facing, width, height } = foe
  const { behind, ahead, up } = REACHES[mood]
  const back = x - facing * width * behind
  const front = x + facing * width * ahead
  const box = {
    left: Math.min(back, front),
    right: Math.max(back, front),
    top: y - height * up,
    bottom: y - height * 0.2,
  }
  return [{ box, hurts: false }]
}

/**
 * A letter that got off the page, with one bite in it. They come in a swarm, and each
 * goes down with one blow: hit them before they jump, or while their teeth are stuck.
 */
export const alphabite: FoeKind = {
  name: "Alphabite",
  mark: "P",
  width: 60,
  height: 62,
  health: 4,
  weight: 0.5,
  touch: 8,
  gold: 2,
  yields: 4,
  goesWith: ["alphabite", "slipsmith", "rubric"],
  bestWith: ["alphabite"],
  parts: fringeOf,
  act(foe, run) {
    if (foe.isGrounded && foe.mood !== "strike") foe.vx = 0
    switch (foe.mood) {
      case "idle": {
        turnToHero(foe, run)
        foe.attack = ""
        if (!foe.isGrounded) break
        const isNear = wayToHero(foe, run).distance < JUMPS_FROM
        // It asks by itself whether it is its turn, so as to join in until then.
        if (isNear && foe.moodSteps > IDLE_STEPS && mayBegin(foe, run)) {
          setMood(foe, "windup")
          break
        }
        joinIn(foe, run)
        if (foe.attack === "") scurry(foe, run)
        break
      }
      case "windup":
        windUp(foe, run)
        break
      case "strike":
        if (foe.moodSteps === 1) foe.vy = -UP
        else if (foe.isGrounded) {
          foe.vx = 0
          setMood(foe, "rest")
          break
        }
        // A wall has stopped it, but it may get over the top of that yet.
        foe.vx = foe.aimX
        break
      case "rest":
        // It may be in a hurry, and take two steps at once.
        if (foe.moodSteps >= REST.pops && foe.attack === "") {
          foe.attack = "pops"
          tell(foe, run, "pops")
        }
        if (foe.moodSteps >= REST.stands) setMood(foe, "idle")
        break
    }
  },
}
