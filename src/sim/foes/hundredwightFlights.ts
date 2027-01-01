import type { Direction } from "@/src/sim/body"
import { hurtFoe } from "@/src/sim/hurt"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { burst } from "@/src/sim/stepShots"
import { type Foe, setMood } from "./foe"
import {
  flip,
  heftOf,
  isDistracted,
  isIn,
  isMeeting,
  isOver,
  MEET_FORCE,
  ouncesIn,
  panX,
  panY,
  scalesIn,
  setHeft,
  slam,
  TRAVEL,
} from "./hundredwightHeft"

/*
 * How the Hundredwight goes up, and what comes of it when he comes down: for him,
 * for the scales, and for whoever stands in the other pan.
 */

/** What pulls him down. It is little for so much weight, so that it can be watched. */
export const PULL = 1.1

/** How much of a landing in the other pan reaches him, by how often he has cracked. */
const GAINS = [2.6, 1.15, 1.35] as const
const HIGHEST = 600
/** Thrown as high as this, he turns over, and comes down on his back. */
export const OVER_FROM = 280
/** With both hands on the chains he is hardly lifted. */
const GRIPS_HEIGHT = 80
/** A pan that comes up as he comes down throws him so high. */
const MET_HEIGHT = 560

/** Nothing hurts him like his own weight. */
const FALL_HURTS = 20
const FALL_HURTS_BY = 0.1
export const MET_HURTS = 36

/** How high the hero is thrown over a pan that is up, besides how far he has fallen. */
const FLINGS = 260
const FLINGS_HIGHEST = 770

const WAVE_SIZE = 56
const WAVE_SPEED = 10.5
const WAVE_DAMAGE = 38

export const antic = (foe: Foe, run: Run, what: string, y = foe.y) =>
  run.events.push({ type: "antic", foe: foe.kind, what, x: foe.x, y })

/** The speed that gets something so high. */
export const speedUp = (height: number, pull = PULL) =>
  Math.sqrt(2 * pull * Math.max(0, height))

/** Where his feet belong while he is in this pan. */
export const footOf = (foe: Foe, run: Run) => {
  const scales = scalesIn(run)
  return scales ? panY(scales, heftOf(foe).side) : foe.homeY
}

/** Nothing that hits him changes how he flies: he is too heavy for that. */
const setOff = (foe: Foe, vy: number) => {
  setHeft(foe, { isUp: true, from: foe.y, vx: foe.vx, vy })
  foe.vy = vy
}

/** He leaves his pan by himself. */
export const goUp = (foe: Foe, run: Run, height: number, vx = 0) => {
  foe.vx = vx
  setOff(foe, -speedUp(height))
  setHeft(foe, { height: 0 })
  antic(foe, run, "jumps")
}

/** The scales throw him up, and whatever he was about is over. */
export const throwUp = (foe: Foe, run: Run, height: number, what: string) => {
  Object.assign(foe, { heldSteps: 0, dazedSteps: 0, stunSteps: 0, vx: 0 })
  foe.attack = "thrown"
  setMood(foe, "rest")
  setOff(foe, -speedUp(height))
  setHeft(foe, { height, left: 0 })
  antic(foe, run, what)
}

/** Whether he holds on to the chains, as he isn't up to anything. */
const isHoldingOn = ({ mood }: Foe) => mood === "idle"

/** He has let go of the chains, as he is about to do something, or has his mind elsewhere. */
const isBusy = (foe: Foe) =>
  foe.mood === "windup" || foe.mood === "strike" || isDistracted(foe)

/** The hero has come down this hard in the pan that he isn't in. */
export const pressed = (
  foe: Foe,
  run: Run,
  side: Direction,
  force: number,
  highest: number = HIGHEST,
) => {
  if (foe.safeSteps > 0 || !isIn(foe, flip(side))) return
  // On his back he goes up with his pan, and stays where he is.
  if (foe.attack === "over") return
  if (isHoldingOn(foe)) {
    throwUp(foe, run, GRIPS_HEIGHT, "holds on")
    return
  }
  // Any good blow that takes him by surprise turns him over.
  const isSurprised = isDistracted(foe) || force >= MEET_FORCE
  const least = isBusy(foe) && isSurprised ? OVER_FROM : 0
  const height = Math.min(highest, Math.max(least, force * GAINS[foe.cracks]))
  throwUp(foe, run, height, height < OVER_FROM ? "hops" : "thrown")
}

/** Throws up a hero that stands in this pan. */
const fling = (run: Run, side: Direction, fallen: number) => {
  const { hero, stats } = run
  const scales = scalesIn(run)
  if (!scales || !hero.isGrounded || !isOver(hero.x, side, hero.width / 2))
    return
  if (Math.abs(hero.y - panY(scales, side)) > 3) return
  const top = Math.min(FLINGS_HIGHEST, 2 * TRAVEL + FLINGS + fallen)
  const height = hero.y - (scales.homeY - top)
  hero.vy = -speedUp(height, stats.gravity)
  hero.isGrounded = false
  hero.isJumping = false
  hero.coyote = 0
  const { x, y } = hero
  run.events.push({ type: "antic", foe: "hundredwight", what: "flings", x, y })
}

/** The floor shakes: a wave goes each way, from so far beside this place. */
export const sendWaves = (run: Run, x: number, y: number, aside: number) => {
  for (const way of [1, -1]) {
    launch(run, {
      look: "wave",
      size: WAVE_SIZE,
      damage: WAVE_DAMAGE,
      gravity: 0,
      x: x + way * aside,
      y,
      vx: way * WAVE_SPEED,
      vy: 0,
    })
  }
}

/** His pan has come down on the floor, and a wave goes each way from there. */
export const shake = (foe: Foe, run: Run) => {
  const { shakes, isUp, side } = heftOf(foe)
  const scales = scalesIn(run)
  if (!shakes || isUp) return
  if (scales && panY(scales, side) < scales.homeY - 4) return
  setHeft(foe, { shakes: false })
  sendWaves(run, foe.x, scales?.homeY ?? foe.y, foe.width / 2)
}

/** Takes so much from him by his own fall. */
export const hurtHimself = (foe: Foe, run: Run, damage: number) =>
  hurtFoe(run, foe, damage, foe.facing, { push: 0 })

/** He is down again. */
const land = (foe: Foe, run: Run, foot: number) => {
  const { side, from, height } = heftOf(foe)
  const scales = scalesIn(run)
  const isThrown = foe.attack === "thrown"
  const isMet = !!scales && isMeeting(scales, foe)
  foe.vx = 0
  if (isMet) {
    hurtHimself(foe, run, MET_HURTS)
    throwUp(foe, run, MET_HEIGHT, "met")
    return
  }
  foe.vy = foot - foe.y
  setHeft(foe, { isUp: false })
  const fallen = Math.max(0, foot - from)
  if (scales) {
    slam(scales, side)
    for (const ounce of ouncesIn(run, flip(side))) burst(run, ounce)
    fling(run, flip(side), fallen)
  }
  if (!isThrown) {
    antic(foe, run, "lands")
    setHeft(foe, { shakes: true })
    return
  }
  if (height < OVER_FROM) {
    antic(foe, run, "stands")
    // It was no throw, but it has cost him his balance.
    foe.attack = "reels"
    setMood(foe, "rest")
    antic(foe, run, "reels")
    return
  }
  // With the little ones on him he shakes the floor however he comes down.
  if (foe.cracks > 0) setHeft(foe, { shakes: true })
  foe.attack = "over"
  setMood(foe, "rest")
  antic(foe, run, "over")
  hurtHimself(foe, run, FALL_HURTS + height * FALL_HURTS_BY)
}

/** One of his little ones has come home, and nothing else matters to him for a while. */
export const hug = (foe: Foe, run: Run) => {
  const isBusyUpThere = heftOf(foe).isUp || foe.attack === "over"
  if (foe.safeSteps > 0 || isBusyUpThere || foe.attack === "hugs") return
  foe.attack = "hugs"
  setMood(foe, "rest")
  setHeft(foe, { left: 0 })
  antic(foe, run, "hugs")
}

/** One step in the air. Tells whether he is down again. */
export const fly = (foe: Foe, run: Run): boolean => {
  foe.vy += PULL
  const foot = footOf(foe, run)
  setHeft(foe, { from: Math.min(heftOf(foe).from, foe.y + foe.vy) })
  if (foe.vy <= 0 || foe.y + foe.vy < foot) return false
  land(foe, run, foot)
  return !heftOf(foe).isUp
}

/** Sits in his pan, wherever that goes. */
export const sit = (foe: Foe, run: Run) => {
  const x = panX(scalesIn(run), heftOf(foe).side, foe)
  foe.vx = Math.max(-6, Math.min(6, x - foe.x))
  foe.vy = footOf(foe, run) - foe.y
}
