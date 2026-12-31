import { boxOf } from "@/src/sim/body"
import { type Foe, setMood } from "@/src/sim/foes/foe"
import { isStoneAt } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import {
  aimOf,
  become,
  conjure,
  type Conjured,
  foeById,
  foesHere,
  isMet,
  type Spell,
  tell,
} from "./spell"

const WIDTH = 84
const HEIGHT = 104
const SPEED = 21
const LASTS = 28
/** It goes up or down only at a slant, however the arrows are held. */
const STEEPEST = Math.PI / 5
const HOLDS = 150
/** Those from this weight on break out much sooner, and so do champions. */
const HEAVY = 5
const HOLDS_HEAVY = 55

const slanted = (run: Run): number => {
  const { held, facing } = run.hero
  const up = Number(held.down) - Number(held.up)
  const isBack = Math.cos(aimOf(run)) < -0.01 || (up !== 0 && facing < 0)
  return isBack ? Math.PI - up * STEEPEST : up * STEEPEST
}

const hold = (run: Run, frame: Conjured, foe: Foe) => {
  const isHeavy = kindOf(foe.kind).weight >= HEAVY || foe.reign !== null
  foe.heldSteps = isHeavy ? HOLDS_HEAVY : HOLDS
  // A champion goes on with its trick as if nothing had been.
  if (!foe.reign) {
    foe.vx = 0
    foe.vy = 0
  }
  if (!isHeavy) setMood(foe, "idle")
  frame.foe = foe.id
  // So that it can be shown when it is about to let go.
  frame.reach = foe.heldSteps
  frame.width = foe.width
  frame.height = foe.height
  frame.x = foe.x
  frame.y = foe.y
  become(frame, "held")
  tell(run, frame, "struck")
}

const fly = (run: Run, frame: Conjured): boolean => {
  frame.x += Math.cos(frame.way) * SPEED
  frame.y += Math.sin(frame.way) * SPEED
  const box = boxOf(frame)
  const foe = foesHere(run).find(
    (one) => one.safeSteps === 0 && isMet(one, box),
  )
  if (foe?.isWarded) {
    foe.isWarded = false
    run.events.push({ type: "wardBroke", x: foe.x, y: foe.y - foe.height / 2 })
    tell(run, frame, "ended")
    return false
  }
  if (foe) {
    hold(run, frame, foe)
    return true
  }
  const { grid } = run.rooms[run.at]
  const isInWall = isStoneAt(grid, frame.x, frame.y - frame.height / 2)
  if (frame.age < LASTS && !isInWall) return true
  tell(run, frame, "ended")
  return false
}

export const stillLife: Spell = {
  name: "Still Life",
  blurb: "Throw a frame that freezes enemies. They look better in it.",
  cost: 140,
  cast(run) {
    const { x, y, height } = run.hero
    conjure(run, {
      spell: "stillLife",
      look: "frame",
      x,
      y: y - (height - HEIGHT) / 2,
      width: WIDTH,
      height: HEIGHT,
      way: slanted(run),
    })
    return true
  },
  step(run, thing) {
    if (thing.look === "frame") return fly(run, thing)
    const foe = foeById(run, thing.foe)
    if (foe && foe.heldSteps > 0) return true
    tell(run, thing, "ended")
    return false
  },
}
