import { CELL } from "@/src/sim/grid"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { hasClearWay } from "./clearWay"
import {
  type Foe,
  type FoeKind,
  type Part,
  setMood,
  turnToHero,
  wayToHero,
} from "./foe"

const WIDTH = 126
const HEIGHT = 150
const FARTHEST = 14 * CELL
const IDLE_STEPS = 16
/** It looks for a marble, fills its cheeks until they are as wide as itself, and holds that. */
export const FILLS_AT = 12
export const FULL_AT = 38
/** Then it shuts its eyes, and aims no more. */
export const SHUTS_EYES_AT = 44
export const WINDUP_STEPS = 58
/** In this step of its strike the marble is out. */
export const SPITS = 2
const STRIKE_STEPS = 16
/** It has lost another one, and looks after it. */
const REST_STEPS = 64

const MARBLE = { size: 58, damage: 15, gravity: 0 }
const SPEED = 8
/** Its mouth, over its feet and before its middle. */
const MOUTH = { up: 70, ahead: 56 }

const mouthOf = ({ x, y, facing }: Foe) => ({
  x: x + facing * MOUTH.ahead,
  y: y - MOUTH.up,
})

/** Its head hangs over its shoulders, and its wreath over that. */
const HEAD = { aside: 14, above: 16, down: 90 }
const partsOf = ({ x, y }: Foe): readonly Part[] => [
  {
    box: {
      left: x - WIDTH / 2 - HEAD.aside,
      right: x + WIDTH / 2 + HEAD.aside,
      top: y - HEIGHT - HEAD.above,
      bottom: y - HEIGHT + HEAD.down,
    },
    hurts: false,
  },
]

/** From its mouth to the chest of the hero. */
const aim = (foe: Foe, { hero }: Run) => {
  const mouth = mouthOf(foe)
  const x = hero.x - mouth.x
  const y = hero.y - hero.height / 2 - mouth.y
  const far = Math.hypot(x, y) || 1
  foe.aimX = x / far
  foe.aimY = y / far
}

const spit = (foe: Foe, run: Run) => {
  const { x, y } = mouthOf(foe)
  launch(run, {
    look: "marble",
    ...MARBLE,
    x,
    y: y + MARBLE.size / 2,
    vx: foe.aimX * SPEED,
    vy: foe.aimY * SPEED,
    by: foe.id,
  })
}

/**
 * The bust of somebody great who has lost his marbles, and loses another with each breath: it
 * flies dead straight at the chest of the hero. Jump it, and get to him before he has found
 * the next.
 */
export const blunderbust: FoeKind = {
  name: "Blunderbust",
  mark: "ß",
  width: WIDTH,
  height: HEIGHT,
  health: 30,
  // It is of stone, and stands where it was put.
  weight: 5,
  touch: 9,
  gold: 12,
  // Two at once from both sides would leave no step that is right.
  oneAtATime: true,
  enough: 1,
  // It only leaves its place if nobody else is left.
  comesLast: true,
  // Those that one would rather not jump into.
  apartFrom: ["highstrung"],
  goesWith: ["fortywink", "lonesole", "buttress", "omnibus", "slipsmith"],
  parts: partsOf,
  act(foe, run) {
    foe.vx *= 0.8
    switch (foe.mood) {
      case "idle":
        turnToHero(foe, run)
        if (
          foe.moodSteps > IDLE_STEPS &&
          wayToHero(foe, run).distance < FARTHEST &&
          hasClearWay(foe, run)
        )
          setMood(foe, "windup")
        break
      case "windup":
        if (foe.moodSteps <= SHUTS_EYES_AT) {
          turnToHero(foe, run)
          aim(foe, run)
        }
        if (foe.moodSteps >= WINDUP_STEPS) setMood(foe, "strike")
        break
      case "strike":
        if (foe.moodSteps === SPITS) spit(foe, run)
        if (foe.moodSteps >= STRIKE_STEPS) setMood(foe, "rest")
        break
      case "rest":
        if (foe.moodSteps >= REST_STEPS) setMood(foe, "idle")
        break
    }
  },
}
