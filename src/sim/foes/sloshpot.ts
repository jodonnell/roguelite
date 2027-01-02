import { launch } from "@/src/sim/shots"
import { ASK, windupOf } from "./ask"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { type Foe, type FoeKind, setMood, turnToHero, wayToHero } from "./foe"
import { spitBall } from "./inkBall"

const NOTICES = 1000
const IDLE_STEPS = 40
const WINDUP_STEPS = 42
const STRIKE_STEPS = 16
const REST_STEPS = 60
const BLOT_GRAVITY = 0.21
const BLOT_SPEED = 8.2
/** A blot is in the air for at least this long, so that it can be seen. */
const LEAST_FLIGHT = 52

/** It spits a ball only along its own floor, and not from far. */
const BALL = { damage: 14, bounces: 3 }
const LEVEL = 100
const BALL_FROM = 780

/** A hero that is faster than this runs. */
const RUNS = 3
/** It throws no further ahead of a hero than this. */
const MOST_AHEAD = 8 * CELL
/** The name of a throw to where the hero is running. */
const LEAD = "lead"

/**
 * Whoever ran from its last throw is thrown at further ahead, and so is anybody that
 * another blot is on its way to, or soon will be: then there is one behind and one
 * before.
 */
const isLeading = (foe: Foe, { rooms, at, shots }: Run) => {
  if (foe.wary === "run") return true
  const pots = rooms[at].foes.filter(
    (other) => other !== foe && other.kind === "sloshpot",
  )
  if (pots.length === 0) return false
  return (
    shots.some(({ look, isFriendly }) => look === "blot" && !isFriendly) ||
    pots.some(
      ({ mood, attack }) =>
        attack === "" && (mood === "windup" || mood === "strike"),
    )
  )
}

const isOnLevel = ({ y, distance }: { y: number; distance: number }) =>
  Math.abs(y) < LEVEL && distance < BALL_FROM

/**
 * An inkpot on two feet that flings its own ink, high and far. Run from it once, and
 * it throws to where you run: then stop, or turn round.
 */
export const sloshpot: FoeKind = {
  name: "Sloshpot",
  mark: "s",
  width: 76,
  height: 78,
  health: 20,
  weight: 1.4,
  touch: 12,
  gold: 10,
  // Somebody to stand behind.
  goesWith: ["buttress", "candleback", "crumbailiff", "biter"],
  // It dips itself into the pot.
  bestWith: ["biter"],
  perches: true,
  act(foe, run) {
    const way = wayToHero(foe, run)
    if (foe.isGrounded) foe.vx = 0
    switch (foe.mood) {
      case "idle":
        turnToHero(foe, run)
        if (foe.moodSteps > IDLE_STEPS && way.distance < NOTICES) {
          setMood(foe, "windup")
        }
        break
      case "windup": {
        turnToHero(foe, run)
        const steps = windupOf(foe, run, WINDUP_STEPS, isOnLevel(way))
        const isPlain = !foe.reign && foe.attack === ""
        if (foe.moodSteps === 1 && isPlain && isLeading(foe, run))
          foe.attack = LEAD
        if (foe.moodSteps >= steps) setMood(foe, "strike")
        break
      }
      case "strike":
        if (foe.moodSteps === 1 && foe.attack === ASK) spitBall(foe, run, BALL)
        else if (foe.moodSteps === 1) {
          const y = foe.y - foe.height
          const steps = Math.max(LEAST_FLIGHT, way.distance / BLOT_SPEED)
          const { vx } = run.hero
          foe.wary = Math.abs(vx) > RUNS ? "run" : ""
          const ahead = foe.attack === LEAD ? vx * steps : 0
          const to = way.x + Math.max(-MOST_AHEAD, Math.min(MOST_AHEAD, ahead))
          const down = run.hero.y - run.hero.height / 2 - y
          launch(run, {
            look: "blot",
            size: 34,
            damage: 20,
            gravity: BLOT_GRAVITY,
            x: foe.x,
            y,
            vx: to / steps,
            vy: down / steps - (BLOT_GRAVITY * steps) / 2,
          })
        }
        if (foe.moodSteps >= STRIKE_STEPS) setMood(foe, "rest")
        break
      case "rest":
        if (foe.moodSteps >= REST_STEPS) setMood(foe, "idle")
        break
    }
  },
}
