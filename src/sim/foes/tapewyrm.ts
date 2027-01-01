import type { Direction } from "@/src/sim/body"
import { CELL, type Grid, isStoneAt } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { hasClearWay } from "./clearWay"
import { type Foe, type FoeKind, setMood, turnToHero, wayToHero } from "./foe"

const WIDTH = 84
const HEIGHT = 74
const CLIMB_SPEED = 4.6
const CRAWL_SPEED = 3.6
const FALL_ACCELERATION = 0.9
const FALL_SPEED = 14
/** What is this near beside it, it can hold on to. */
const HOLDS_WITHIN = 8
const LOOKS_FOR_WALLS = 20 * CELL
/** It measures who is this near, and about as high as it is. */
const NOTICES = 16 * CELL
const SAME_HEIGHT = 44
const IDLE_STEPS = 40
const WINDUP_STEPS = 44
/** All of its tape. */
export const LONGEST = 20 * CELL
const TAPE_SPEED = 44
const TAPE_HEIGHT = 28
/** The tape stays out for so long once it is all out. */
const OUT_STEPS = 6
/** The tape hums, and then it comes along it. */
const TAUT_STEPS = 30
const REEL_SPEED = 17
const REEL_STEPS = 76
const STEP_UP = 14
const REST_STEPS = 62
const BACK_SPEED = 24
const SNAPPED_STEPS = 125

const middleOf = ({ y, height }: Foe) => y - height / 2

/** How far the stone is on this side, up to so far. */
const stoneBeside = (
  { x, y, height }: Foe,
  grid: Grid,
  way: Direction,
  most: number,
): number | null => {
  for (let far = 0; far <= most; far += 4) {
    if (isStoneAt(grid, x + way * far, y - height / 2)) return far
  }
  return null
}

/** How much of its tape is out now. While it is, `aimX` is where it goes to. */
export const tapeOf = ({ mood, moodSteps, attack, x, aimX }: Foe): number => {
  const all = Math.abs(aimX - x)
  if (attack === "fitting") {
    return mood === "idle" ? 0 : Math.min(all, moodSteps * TAPE_SPEED)
  }
  if (attack === "reel") return mood === "rest" ? 0 : all
  if (attack !== "") return 0
  if (mood === "strike") return Math.min(all, moodSteps * TAPE_SPEED)
  if (mood === "rest") return Math.max(0, all - moodSteps * BACK_SPEED)
  return 0
}

/** The wall that it holds on to, if there is one. */
const wallAt = (foe: Foe, grid: Grid): Direction | 0 => {
  const near = foe.width / 2 + HOLDS_WITHIN
  if (stoneBeside(foe, grid, 1, near) !== null) return 1
  return stoneBeside(foe, grid, -1, near) === null ? 0 : -1
}

const fall = (foe: Foe) => {
  foe.vy = Math.min(FALL_SPEED, Math.max(0, foe.vy) + FALL_ACCELERATION)
}

/** Up or down the wall, as far as that goes, to be as high as the hero. */
const climb = (foe: Foe, run: Run, wall: Direction) => {
  const { y } = wayToHero(foe, run)
  const way = Math.sign(y)
  const speed = Math.min(CLIMB_SPEED, Math.abs(y) / 5)
  const beside = foe.x + wall * (foe.width / 2 + HOLDS_WITHIN)
  const ahead = middleOf(foe) + way * (speed + 4)
  const goesOn = isStoneAt(run.rooms[run.at].grid, beside, ahead)
  foe.vx = wall
  foe.facing = wall > 0 ? -1 : 1
  // Where the wall ends over a door, it lets go to get down to the hero.
  if (!goesOn && y > SAME_HEIGHT) fall(foe)
  else foe.vy = goesOn ? way * speed : 0
}

/**
 * Down to the floor, and there to the nearest wall, unless the hero stands there too.
 * Tells whether it stays where it is.
 */
const crawl = (foe: Foe, run: Run): boolean => {
  const { grid } = run.rooms[run.at]
  fall(foe)
  const right = stoneBeside(foe, grid, 1, LOOKS_FOR_WALLS) ?? Infinity
  const left = stoneBeside(foe, grid, -1, LOOKS_FOR_WALLS) ?? Infinity
  const isAsHigh = Math.abs(wayToHero(foe, run).y) <= SAME_HEIGHT
  if (right === left || (foe.isGrounded && isAsHigh)) {
    foe.vx *= 0.8
    turnToHero(foe, run)
    return true
  }
  foe.facing = right < left ? 1 : -1
  foe.vx = foe.facing * CRAWL_SPEED
  return false
}

const isMeasuring = ({ mood, attack }: Foe) =>
  mood === "strike" || (mood === "windup" && attack === "reel")

const look = (foe: Foe, run: Run) => {
  const wall = wallAt(foe, run.rooms[run.at].grid)
  let isSet = true
  if (wall) climb(foe, run, wall)
  else isSet = crawl(foe, run) && foe.isGrounded
  const { x, y } = wayToHero(foe, run)
  const ahead = x * foe.facing
  if (!isSet || foe.moodSteps < IDLE_STEPS) return
  if (ahead < 0 || ahead > NOTICES || Math.abs(y) > SAME_HEIGHT) return
  if (!hasClearWay(foe, run)) return
  foe.attack = ""
  setMood(foe, "windup")
}

const announce = (run: Run, foe: Foe, what: string, x = foe.x) =>
  run.events.push({
    type: "antic",
    foe: "tapewyrm",
    what,
    x,
    y: middleOf(foe),
  })

/**
 * A tailor's tape that climbs the walls, and measures whoever is as high as it is. Its
 * tape catches in the wall behind them, and it comes along it. A blow while the tape is
 * out, also at the tape, makes it snap.
 */
export const tapewyrm: FoeKind = {
  name: "Tapewyrm",
  mark: "y",
  width: WIDTH,
  height: HEIGHT,
  health: 28,
  weight: 1.8,
  touch: 16,
  flies: true,
  gold: 13,
  // They keep the hero from staying at the height that is safe.
  goesWith: ["buttress", "candleback", "overdue", "lonesole"],
  bestWith: ["lonesole"],
  parts(foe) {
    const long = tapeOf(foe)
    if (long < 1) return []
    const to = foe.x + foe.facing * long
    return [
      {
        box: {
          left: Math.min(foe.x, to),
          right: Math.max(foe.x, to),
          top: middleOf(foe) - TAPE_HEIGHT / 2,
          bottom: middleOf(foe) + TAPE_HEIGHT / 2,
        },
        hurts: foe.mood === "strike" && foe.attack === "",
      },
    ]
  },
  isHarmless: ({ mood, attack }) => mood === "rest" || attack === "snapped",
  softness: ({ mood, attack }) =>
    mood === "rest" && attack === "snapped" ? 1.6 : 1,
  onHit(foe, run) {
    if (!isMeasuring(foe)) return
    foe.attack = "snapped"
    announce(run, foe, "snaps")
  },
  act(foe, run) {
    const { grid } = run.rooms[run.at]
    if (foe.attack === "snapped" && foe.mood !== "rest") setMood(foe, "rest")
    switch (foe.mood) {
      case "idle":
        look(foe, run)
        break
      case "windup": {
        foe.vx = 0
        foe.vy = 0
        if (foe.attack === "reel") {
          if (foe.moodSteps >= TAUT_STEPS) setMood(foe, "strike")
          break
        }
        // Where its tape will end is settled, and to be seen, from the start.
        const far = stoneBeside(foe, grid, foe.facing, LONGEST)
        foe.aimX = foe.x + foe.facing * (far ?? LONGEST)
        foe.aimY = far === null ? 0 : 1
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      }
      case "strike": {
        const wasOnStep = foe.vy < 0
        foe.vy = 0
        foe.vx = 0
        const left = Math.abs(foe.aimX - foe.x)
        if (foe.attack === "reel") {
          const isThere = left < foe.width / 2 + HOLDS_WITHIN
          // Where its tape went it can go too, if it pulls in its feet.
          const ahead = foe.x + foe.facing * (foe.width / 2 + REEL_SPEED)
          const isStep =
            isStoneAt(grid, ahead, foe.y - 1) &&
            !isStoneAt(grid, ahead, middleOf(foe))
          if (isStep && !isThere) foe.vy = -STEP_UP
          const isStopped = foe.hitWall && !isStep && !wasOnStep
          if (isThere || isStopped || foe.moodSteps > REEL_STEPS) {
            setMood(foe, "rest")
          } else foe.vx = foe.facing * REEL_SPEED
          break
        }
        const outAt = Math.ceil(left / TAPE_SPEED)
        if (foe.moodSteps === outAt && foe.aimY)
          announce(run, foe, "hooks", foe.aimX)
        if (foe.moodSteps < outAt + OUT_STEPS) break
        if (foe.aimY) foe.attack = "reel"
        setMood(foe, foe.aimY ? "windup" : "rest")
        break
      }
      case "rest":
        foe.vx *= 0.8
        if (foe.attack === "snapped") fall(foe)
        else foe.vy = 0
        if (
          foe.moodSteps <
          (foe.attack === "snapped" ? SNAPPED_STEPS : REST_STEPS)
        )
          break
        foe.attack = ""
        setMood(foe, "idle")
        break
    }
  },
}
