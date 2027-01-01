import { cosOf, sinOf } from "@/src/sim/angles"
import { boxOf } from "@/src/sim/body"
import { type Foe, foeWith, setMood } from "@/src/sim/foes/foe"
import { isStoneAt } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import {
  aimOf,
  become,
  conjure,
  type Conjured,
  foesHere,
  isMet,
  placesOf,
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
  const isBack = cosOf(aimOf(run)) < -0.01 || (up !== 0 && facing < 0)
  return isBack ? Math.PI - up * STEEPEST : up * STEEPEST
}

/** Whom it would catch if it were thrown now. */
const wouldCatch = (run: Run): Foe | undefined => {
  const { x, y, height } = run.hero
  const { grid } = run.rooms[run.at]
  const way = slanted(run)
  const middle = y - height / 2
  for (let far = SPEED; far < SPEED * LASTS; far += SPEED) {
    const [across, down] = [x + cosOf(way) * far, middle + sinOf(way) * far]
    if (isStoneAt(grid, across, down)) return undefined
    const box = {
      left: across - WIDTH / 2,
      right: across + WIDTH / 2,
      top: down - HEIGHT / 2,
      bottom: down + HEIGHT / 2,
    }
    const foe = foesHere(run).find(
      (one) => one.safeSteps === 0 && isMet(one, box),
    )
    if (foe) return foe
  }
  return undefined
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
  frame.x += cosOf(frame.way) * SPEED
  frame.y += sinOf(frame.way) * SPEED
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
  aims(run) {
    const foe = wouldCatch(run)
    return foe && foe.heldSteps === 0 ? placesOf([foe]) : []
  },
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
    const foe = foeWith(run, thing.foe)
    if (foe && foe.heldSteps > 0) return true
    tell(run, thing, "ended")
    return false
  },
}
