import { clamp } from "@/src/sim/between"
import { type Box, isLedgeAhead } from "@/src/sim/body"
import { CELL, ceilingAbove, cellAt, type Grid } from "@/src/sim/grid"
import {
  type Foe,
  type FoeKind,
  patrol,
  seesHeroAhead,
  setMood,
  turnToHero,
  wayToHero,
} from "./foe"

const WIDTH = 300
/** It just fits under a ceiling five cells up. */
const HEIGHT = 296
const PATROL_SPEED = 0.8
/** It walks for so long, and then it stands, to see whether everything still holds. */
const WALKS = 210
const ROUND = WALKS + 290
/** For how long it has stood there on its round. It is less than 0 while it walks. */
export const stoodFor = ({ moodSteps }: Foe) => (moodSteps % ROUND) - WALKS
const ADVANCE_SPEED = 1.5
const NOTICES = 11 * CELL
const NOTICES_ABOVE = 4 * CELL
/** For so long a hero behind it is safe from it. */
const TURN_STEPS = 46
/** It comes no closer than this before it rears. */
const NEAR = 3.2 * CELL
const REARS_FROM = 5.2 * CELL
const IDLE_STEPS = 50
export const WINDUP_STEPS = 78
/** So long before it falls, always, it snorts, and its horns go over. */
export const LAST_SIGN = 13
/** It falls forward for so long, and its horns go on into the roof. */
export const FALL_SPEED = 9
export const LANDS = 10
export const STRIKE_STEPS = 16
/** It has to pull them out again. */
const STUCK_STEPS = 116

/** Its head, its horns and its forelegs, which it lifts up as it rears. */
const RISES = 178
/** Its horns stand up as it draws its head in, and it is by so much higher at once. */
const HORNS_UP = 0.42
/** It sinks onto its haunches first, and is up by then. */
const GOES_UP = { from: 20, to: 38 }
/** A crowned one is still at it, and goes up again at once. */
const GOES_UP_AGAIN = { from: 0, to: 16 }
const raisedOf = ({
  x,
  y,
  width,
  height,
  facing,
  mood,
  moodSteps,
  reign,
}: Foe): Box => {
  const { from, to } = reign?.beat ? GOES_UP_AGAIN : GOES_UP
  const part =
    mood === "windup"
      ? Math.max(HORNS_UP, Math.min(1, (moodSteps - from) / (to - from)))
      : 1 - clamp(moodSteps / (LANDS + 3), 0, 1) ** 2
  const ends = [x - facing * width * 0.7, x + (facing * width) / 2]
  return {
    left: Math.min(...ends),
    right: Math.max(...ends),
    top: y - height - RISES * part,
    bottom: y - height / 2,
  }
}

/** It walks up and down, so it has a floor of twice so many cells. */
const PACES = 4
/** Whether it can rear here: its head would be in the roof, or it on a shelf. */
const fits = (grid: Grid, x: number, y: number) => {
  const isHigh = [-WIDTH / 2, 0, WIDTH / 2].every(
    (aside) => y - ceilingAbove(grid, x + aside, y - HEIGHT) >= HEIGHT + RISES,
  )
  const row = Math.floor(y / CELL)
  const column = Math.floor(x / CELL)
  const isHeld = (at: number) => cellAt(grid, at, row) !== "empty"
  let wide = 1
  for (let at = column - 1; at > column - 2 * PACES && isHeld(at); at -= 1) {
    wide += 1
  }
  for (let at = column + 1; at < column + 2 * PACES && isHeld(at); at += 1) {
    wide += 1
  }
  return isHigh && wide >= 2 * PACES
}

/** Its horns are on their way down for so long before they are where one stands. */
const ON_ITS_WAY = 4
/** Its horns and its hooves, which come down before it. Its back harms nobody. */
const hornsOf = ({ x, y, width, height, facing }: Foe): Box => {
  const ends = [x + facing * width * 0.08, x + facing * width * 0.76]
  return {
    left: Math.min(...ends),
    right: Math.max(...ends),
    top: y - height * 0.66,
    bottom: y,
  }
}
/** Its hind end, which flies up behind it as its horns hit. */
const hindOf = ({ x, y, width, height, facing }: Foe): Box => {
  const ends = [x, x - facing * width * 0.68]
  return {
    left: Math.min(...ends),
    right: Math.max(...ends),
    top: y - height,
    bottom: y - height * 0.25,
  }
}
/** Once they are stuck in the roof, they harm nobody any more. */
const isComingDown = ({ mood, moodSteps }: Foe) =>
  mood === "strike" && moodSteps >= ON_ITS_WAY && moodSteps <= LANDS + 2

/**
 * A goat of stone that has held up a wall for so long that it has become one. It rears,
 * and comes down horns first on whoever is before it. Go through under it as it stands
 * up there: behind it nothing happens, and its horns are stuck in the roof.
 */
export const buttress: FoeKind = {
  name: "Buttress",
  mark: "g",
  width: WIDTH,
  height: HEIGHT,
  health: 60,
  // No blow moves it.
  weight: 7,
  touch: 15,
  gold: 17,
  oneAtATime: true,
  yields: 0,
  goesWith: ["dingle", "sockdolager", "dandelord", "sloshpot"],
  fits,
  isBodyHarmless: () => true,
  parts(foe) {
    if (foe.mood === "idle") return []
    const horns = { box: hornsOf(foe), hurts: isComingDown(foe) }
    const hind = { box: hindOf(foe), hurts: false }
    if (foe.mood === "rest") return [horns, hind]
    const raised = { box: raisedOf(foe), hurts: false }
    // A crowned one pulls them out again as it goes up once more.
    const isOut = foe.mood === "windup" && !foe.reign?.beat
    return isOut ? [raised] : [raised, horns, hind]
  },
  act(foe, run) {
    const { grid } = run.rooms[run.at]
    switch (foe.mood) {
      case "idle": {
        const { x, y } = wayToHero(foe, run)
        if (Math.abs(x) > NOTICES || Math.abs(y) > NOTICES_ABOVE) {
          if (stoodFor(foe) < 0) patrol(foe, grid, PATROL_SPEED)
          else foe.vx = 0
          break
        }
        const isAhead = x * foe.facing > 0
        foe.behindSteps = isAhead ? 0 : foe.behindSteps + 1
        if (foe.behindSteps > TURN_STEPS) {
          foe.behindSteps = 0
          turnToHero(foe, run)
        }
        const isStopped =
          !isAhead || Math.abs(x) < NEAR || isLedgeAhead(foe, grid, foe.facing)
        foe.vx = isStopped ? 0 : foe.facing * ADVANCE_SPEED
        if (foe.moodSteps > IDLE_STEPS && seesHeroAhead(foe, run, REARS_FROM)) {
          setMood(foe, "windup")
        }
        break
      }
      case "windup":
        foe.behindSteps = 0
        foe.vx = 0
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike": {
        const isFalling =
          foe.moodSteps < LANDS && !isLedgeAhead(foe, grid, foe.facing)
        foe.vx = isFalling ? foe.facing * FALL_SPEED : 0
        if (foe.moodSteps === LANDS) {
          const x = foe.x + (foe.facing * foe.width) / 2
          run.events.push({ type: "thud", x, y: foe.y })
        }
        if (foe.moodSteps >= STRIKE_STEPS) setMood(foe, "rest")
        break
      }
      case "rest":
        foe.vx = 0
        if (foe.moodSteps >= STUCK_STEPS) setMood(foe, "idle")
        break
    }
  },
}
