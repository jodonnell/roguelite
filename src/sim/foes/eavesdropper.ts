import { CELL, ceilingAbove, type Grid } from "@/src/sim/grid"
import { launch, type Shot } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { hasClearWay } from "./clearWay"
import { type Foe, type FoeKind, setMood, turnToHero, wayToHero } from "./foe"

const HEIGHT = 92
/** It hangs so high over the hero's feet: low enough to be hit from the ground. */
const HANGS_AT = 104
const LEAST_ROPE = 24
const SLIDE_SPEED = 5
const NOTICES = 11 * CELL
/** It hears steps far below it, and comes down for them. */
const HEARS = 17 * CELL
const IDLE_STEPS = 34
const WINDUP_STEPS = 46
const STRIKE_STEPS = 16
/** It listens for at least so long whether its shout has hit. */
const REST_STEPS = 56
const STARTLED_STEPS = 132
const FALL_ACCELERATION = 1.1
const FALL_SPEED = 16
const HOOT_SPEED = 9.8
const HOOT_DAMAGE = 14

const clamp = (value: number, least: number, most: number) =>
  Math.max(least, Math.min(most, value))

/** Where its rope is tied. */
export const beamOf = ({ homeX, homeY }: Foe, grid: Grid) => ({
  x: homeX,
  y: ceilingAbove(grid, homeX, homeY - HEIGHT),
})

const hootOf = (foe: Foe, { shots }: Run): Shot | undefined =>
  shots.find(({ look, by }) => look === "hoot" && by === foe.id)

const shout = (foe: Foe, run: Run) => {
  const { x, y, distance } = wayToHero(foe, run)
  launch(run, {
    look: "hoot",
    size: 46,
    damage: HOOT_DAMAGE,
    gravity: 0,
    x: foe.x + (x / distance) * 40,
    y: foe.y - foe.height / 2 + 23 + (y / distance) * 40,
    vx: (x / distance) * HOOT_SPEED,
    vy: (y / distance) * HOOT_SPEED,
    by: foe.id,
  })
}

/**
 * Up or down its rope, to be just over the hero. It never lets go of its beam. Tells
 * whether it is there.
 */
const slide = (foe: Foe, run: Run): boolean => {
  const beam = beamOf(foe, run.rooms[run.at].grid)
  const { x, y } = wayToHero(foe, run)
  const isHeard = Math.abs(x) < NOTICES && Math.abs(y) < HEARS
  const to =
    isHeard && hasClearWay(foe, run) ? run.hero.y - HANGS_AT : foe.homeY
  const highest = beam.y + LEAST_ROPE + foe.height
  const left = Math.max(highest, to) - foe.y
  foe.vy = clamp(left / 10, -SLIDE_SPEED, SLIDE_SPEED)
  // A blow swings it, and its rope brings it back.
  foe.vx = (beam.x - foe.x) / 8
  return Math.abs(left) < CELL / 2
}

/**
 * It hangs on a bell rope with its ears open, and shouts what it has heard. What it
 * shouts comes back from the wall, louder than it can bear: whoever lets the shout by,
 * and its echo too, sees it fall off its rope.
 */
export const eavesdropper: FoeKind = {
  name: "Eavesdropper",
  mark: "x",
  width: 84,
  height: HEIGHT,
  health: 30,
  weight: 1.4,
  touch: 12,
  flies: true,
  gold: 12,
  // Its echo hits them too.
  goesWith: ["candleback", "leaflet", "biter"],
  // It comes down onto heads as it listens: only what it shouts is meant to hurt.
  isHarmless: ({ mood }) => mood !== "strike",
  softness: ({ mood, attack }) =>
    mood === "rest" && attack === "startled" ? 1.6 : 1,
  act(foe, run) {
    if (foe.attack === "startled" && foe.mood !== "rest") setMood(foe, "rest")
    switch (foe.mood) {
      case "idle": {
        const isSet = slide(foe, run)
        turnToHero(foe, run)
        if (
          isSet &&
          foe.moodSteps > IDLE_STEPS &&
          !hootOf(foe, run) &&
          wayToHero(foe, run).distance < NOTICES &&
          hasClearWay(foe, run)
        )
          setMood(foe, "windup")
        break
      }
      case "windup":
        foe.vx = 0
        foe.vy = 0
        turnToHero(foe, run)
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike":
        foe.vx = 0
        foe.vy = 0
        if (foe.moodSteps === 1) shout(foe, run)
        if (foe.moodSteps >= STRIKE_STEPS) setMood(foe, "rest")
        break
      case "rest": {
        const isStartled = foe.attack === "startled"
        foe.vx = 0
        foe.vy = isStartled
          ? Math.min(FALL_SPEED, Math.max(0, foe.vy) + FALL_ACCELERATION)
          : 0
        if (isStartled ? foe.moodSteps < STARTLED_STEPS : hootOf(foe, run))
          break
        if (foe.moodSteps < REST_STEPS) break
        foe.attack = ""
        setMood(foe, "idle")
        break
      }
    }
  },
}
