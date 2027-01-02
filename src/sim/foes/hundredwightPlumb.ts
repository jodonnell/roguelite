import { boxOf, holdStill, overlaps } from "@/src/sim/body"
import { tell } from "@/src/sim/furniture/piece"
import { CELL, SCREEN_WIDTH } from "@/src/sim/grid"
import { hurtHero } from "@/src/sim/hurt"
import { launch, type Shot } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { burst } from "@/src/sim/stepShots"
import { type Foe, setMood } from "./foe"
import type { Attack } from "./hundredwightAttacks"
import {
  antic,
  hurtHimself,
  MET_HURTS,
  pressed,
  sendWaves,
  sit,
} from "./hundredwightFlights"
import {
  flip,
  heftOf,
  himIn,
  isOver,
  panY,
  scalesIn,
  sideOf,
  slam,
} from "./hundredwightHeft"

/*
 * The other idea of the Hundredwight: he has brought Plumb, who hangs on a line under
 * the roof and is even heavier than he is. He lets it fall on whoever is there, and
 * hasn't thought of what it does to the scales.
 */

const PLUMB_SIZE = { width: 92, height: 120 }
const PLUMB_DAMAGE = 44
/** It is let down on the side of the door, clear of the name that is written there. */
const ASIDE = 9.5 * CELL
/** Its tip is so high while it hangs there. */
const HANGS_AT = 5 * CELL
/** Where its line runs, the walls leave it so much room. */
const FROM_WALL = 5 * CELL
/** So fast he pulls it along after the hero. */
const FOLLOWS = 24
/** Then it hangs still for so long, and it is seen where it will fall. */
const STILL_STEPS = 11
const PULL = 2.2
/** It comes down in a pan as hard as somebody from high up. */
const FORCE = 265
/** But it only just turns him over: a plunge can do more than he does to himself. */
const THROWS = 290
const LIES_STEPS = 30
const HAUL = 15

export const plumbIn = ({ shots }: Run): Shot | undefined =>
  shots.find(({ look }) => look === "plumb")

/** Whether it is up there, ready to be let down on somebody. */
export const isPlumbUp = (run: Run) => plumbIn(run)?.y === HANGS_AT

/** Lets it down from the roof, over the pan that he isn't in. */
export const hangPlumb = (foe: Foe, run: Run) => {
  launch(run, {
    look: "plumb",
    size: PLUMB_SIZE.width,
    damage: 0,
    gravity: 0,
    x: SCREEN_WIDTH / 2 + flip(heftOf(foe).side) * ASIDE,
    y: 0,
    vx: 0,
    vy: 0,
  })
  const plumb = plumbIn(run)
  if (plumb) Object.assign(plumb, { ...PLUMB_SIZE, isDown: true })
}

const fall = (shot: Shot) =>
  Object.assign(shot, { isDown: false, age: 0, damage: PLUMB_DAMAGE })

export const plumb: Attack = {
  windupSteps: 62,
  restSteps: 12,
  strike(foe, run) {
    sit(foe, run)
    const shot = plumbIn(run)
    if (!shot || (foe.moodSteps > STILL_STEPS && shot.isDown)) return true
    if (foe.moodSteps === STILL_STEPS) {
      fall(shot)
      antic(foe, run, "lets go")
    }
    return false
  },
}

/** It lies there now, and harms nobody. */
const lieDown = (shot: Shot, y: number, isInPan = false) =>
  Object.assign(shot, {
    y,
    vy: 0,
    age: 0,
    damage: 0,
    isDown: true,
    isEcho: isInPan,
    // The floor shakes as soon as that pan is down on it.
    bounces: isInPan ? 1 : 0,
  })

const thud = (run: Run, { x, width }: Shot, { kind: foe }: Foe, y: number) => {
  run.events.push({ type: "antic", foe, what: "thuds", x, y })
  sendWaves(run, x, y, width / 2)
}

const comeDown = (run: Run, shot: Shot, him: Foe) => {
  const scales = scalesIn(run)
  const { side: his, isUp } = heftOf(him)
  const y = shot.y + shot.vy
  const top = him.y - him.height
  const isOnHim = !isUp && Math.abs(shot.x - him.x) < him.width / 2 && y >= top
  if (isOnHim) {
    lieDown(shot, top)
    antic(him, run, "bonked", top)
    if (him.safeSteps > 0) return
    hurtHimself(him, run, MET_HURTS)
    him.attack = "ready"
    setMood(him, "idle")
    return
  }
  const side = sideOf(shot.x)
  const isInPan = !!scales && isOver(shot.x, side)
  const floor = isInPan ? panY(scales, side) : (scales?.homeY ?? him.homeY)
  if (y < floor) {
    shot.y = y
    return
  }
  lieDown(shot, floor, isInPan)
  if (isInPan && side !== his) {
    slam(scales, side, FORCE)
    tell(run, scales, "slams", { x: shot.x, y: floor })
    pressed(him, run, side, FORCE, THROWS)
    return
  }
  thud(run, shot, him, floor)
}

export const stepPlumb = (run: Run, shot: Shot) => {
  holdStill(shot)
  const him = himIn(run)
  if (!him) {
    // It has nobody to fall for any more.
    if (!shot.isDown) burst(run, shot)
    return
  }
  const pace = run.help.pace
  shot.age += pace
  if (!shot.isDown) {
    shot.vy += PULL * pace
    comeDown(run, shot, him)
    if (!shot.isDown && overlaps(boxOf(run.hero), boxOf(shot))) {
      hurtHero(run, shot.damage, shot.wasX, { shot })
    }
    return
  }
  if (shot.y < HANGS_AT) shot.y = Math.min(HANGS_AT, shot.y + HAUL)
  else if (shot.y > HANGS_AT) {
    const scales = scalesIn(run)
    if (shot.age > LIES_STEPS) shot.y = Math.max(HANGS_AT, shot.y - HAUL)
    else if (shot.isEcho && scales) {
      shot.y = panY(scales, sideOf(shot.x))
      if (!shot.bounces || shot.y < scales.homeY - 4) return
      shot.bounces = 0
      thud(run, shot, him, scales.homeY)
    }
  } else if (him.attack === "plumb" && him.mood === "windup") {
    const wide = run.rooms[run.at].grid[0].length * CELL
    const to = Math.max(FROM_WALL, Math.min(wide - FROM_WALL, run.hero.x))
    shot.x += Math.max(-FOLLOWS, Math.min(FOLLOWS, to - shot.x))
  }
}
