import { setState } from "@/src/sim/furniture/piece"
import { RAIL_BRAKES } from "@/src/sim/furniture/nobodysLamp"
import { SCREEN_WIDTH } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import type { Foe } from "./foe"
import {
  antic,
  HAND_LIES,
  type Hollow,
  hollowOf,
  lampIn,
  setHollow,
  type Spot,
} from "./nobodyMind"

type Attack = Readonly<{
  windupSteps: number
  restSteps: number
  /** What his gloves do as he winds up, with so many steps left. */
  aim: (foe: Foe, run: Run, left: number) => void
  /** Does a step of the strike. Tells whether it is over. */
  strike: (foe: Foe, run: Run) => boolean
}>

/**
 * So long before each blow his hat falls down over his eyes, as he can't look. So his
 * glove no longer follows the hero from then on.
 */
export const LAST_SIGN = 15
/** He starts, before he does anything else. */
export const STARTS = 9
const SLAP_OVER = 318
/** It dips first, as whoever wants to go far up does. */
const DIPS_UNTIL = 21
const DIP = { aside: 196, over: 130 }
/** And it draws up so much more as his hat is down. */
const SLAP_MORE = 64
const SLAP_SPEED = 64
const SWEEP_SPEED = 23
const WALL = 130
const CLAP_ASIDE = 330
const CLAP_SPEED = 33
/** So far it backs off from the floor that it is about to wipe. */
const SWEEP_BACK = 34
/** As fast as a glove walks on two fingers. */
const WALKS = 40
/** Both gloves are so far from the middle when they meet. */
const CLAP_MEETS = 52
const FOLLOWS = 26

/** Moves a spot nearer to another, slower as it gets there. */
const nearer = (from: Spot, to: Spot, speed: number): Spot => {
  const [x, y] = [to.x - from.x, to.y - from.y]
  const far = Math.hypot(x, y)
  if (far < 1) return to
  const part = Math.min(
    1,
    Math.max(speed * 0.12, Math.min(speed, far * 0.2)) / far,
  )
  return { x: from.x + x * part, y: from.y + y * part }
}

/** So many steps he has been at it, with so many left. */
const since = ({ attack }: Foe, left: number) =>
  ATTACKS[attack].windupSteps - left

const put = (foe: Foe, hand: 0 | 1, spot: Spot) => {
  const [left, right] = hollowOf(foe).hands
  const hands: Hollow["hands"] = hand === 0 ? [spot, right] : [left, spot]
  setHollow(foe, { hands })
}
export const moveHand = (foe: Foe, hand: 0 | 1, to: Spot, speed = FOLLOWS) =>
  put(foe, hand, nearer(hollowOf(foe).hands[hand], to, speed))

const inside = (x: number) => Math.max(WALL, Math.min(SCREEN_WIDTH - WALL, x))

/** All that he does. None of it harms anybody who is in the dark. */
export const ATTACKS: Readonly<Record<string, Attack>> = {
  /** Sends the light to the hero. Nothing of him could touch it otherwise. */
  shove: {
    windupSteps: 48,
    restSteps: 12,
    aim(foe, run, left) {
      const lamp = lampIn(run)
      if (!lamp) return
      const way = run.hero.x < lamp.x ? -1 : 1
      setHollow(foe, { way })
      const back = left < LAST_SIGN ? 176 : 126
      moveHand(
        foe,
        hollowOf(foe).hand,
        { x: lamp.x - way * back, y: lamp.y },
        40,
      )
    },
    strike(foe, run) {
      const { way, hand, hands } = hollowOf(foe)
      const lamp = lampIn(run)
      if (!lamp) return true
      const { x, y } = hands[hand]
      put(foe, hand, { x: x + way * 34, y })
      if (Math.abs(x + way * 34 - lamp.x) > 70 && foe.moodSteps < 12)
        return false
      const far = Math.abs(run.hero.x - lamp.x)
      const speed = Math.max(9, Math.min(34, far * (1 - RAIL_BRAKES) + 1))
      lamp.vx = way * speed
      antic(foe, run, "shoves", lamp)
      return true
    },
  },
  /** Comes down flat where the hero stood: be gone by then. */
  slap: {
    windupSteps: 62,
    restSteps: 32,
    aim(foe, run, left) {
      const { hand, aim } = hollowOf(foe)
      if (left > LAST_SIGN)
        setHollow(foe, { aim: { x: inside(run.hero.x), y: foe.y } })
      const gone = since(foe, left)
      if (gone < STARTS) return
      if (gone < DIPS_UNTIL) {
        const aside = hand === 0 ? -DIP.aside : DIP.aside
        moveHand(foe, hand, { x: foe.x + aside, y: foe.y - DIP.over }, 30)
        return
      }
      const isBlind = left <= LAST_SIGN
      const to = {
        x: isBlind ? aim.x : inside(run.hero.x),
        y: foe.y - SLAP_OVER - (isBlind ? SLAP_MORE : 0),
      }
      moveHand(foe, hand, to, 46)
    },
    strike(foe, run) {
      const { hand, hands, aim } = hollowOf(foe)
      const lowest = foe.y - HAND_LIES
      const { y } = hands[hand]
      if (y < lowest) {
        put(foe, hand, { x: aim.x, y: Math.min(lowest, y + SLAP_SPEED) })
        if (y + SLAP_SPEED >= lowest) {
          antic(foe, run, "slaps", { x: aim.x, y: foe.y })
          foe.moodSteps = 1
        }
        return false
      }
      return foe.moodSteps > 5
    },
  },
  /** Wipes the whole floor, from one wall to the other: jump it. */
  sweep: {
    windupSteps: 64,
    restSteps: 24,
    aim(foe, run, left) {
      if (left > LAST_SIGN)
        setHollow(foe, { way: run.hero.x < SCREEN_WIDTH / 2 ? -1 : 1 })
      const { hand, way } = hollowOf(foe)
      const from = way > 0 ? WALL : SCREEN_WIDTH - WALL
      if (since(foe, left) < STARTS) return
      // It walks there, and backs off a little before it runs.
      const back = left <= LAST_SIGN ? SWEEP_BACK : 0
      const to = { x: from - way * back, y: foe.y - HAND_LIES }
      moveHand(foe, hand, to, WALKS)
    },
    strike(foe, run) {
      const { hand, hands, way } = hollowOf(foe)
      const { x, y } = hands[hand]
      if (foe.moodSteps === 1) antic(foe, run, "sweeps", hands[hand])
      const next = x + way * SWEEP_SPEED
      put(foe, hand, { x: next, y })
      return (next - (way > 0 ? SCREEN_WIDTH - WALL : WALL)) * way > 0
    },
  },
  /** Both gloves close on the hero: up and over, or out by a dash. */
  clap: {
    windupSteps: 64,
    restSteps: 34,
    aim(foe, run, left) {
      if (left > LAST_SIGN)
        setHollow(foe, { aim: { x: run.hero.x, y: foe.y - HAND_LIES - 14 } })
      const { aim } = hollowOf(foe)
      if (since(foe, left) < STARTS) return
      const aside = left > LAST_SIGN ? CLAP_ASIDE - 60 : CLAP_ASIDE
      moveHand(foe, 0, { x: aim.x - aside, y: aim.y }, 44)
      moveHand(foe, 1, { x: aim.x + aside, y: aim.y }, 44)
    },
    strike(foe, run) {
      const { hands, aim } = hollowOf(foe)
      const far = hands[1].x - aim.x - CLAP_SPEED
      const aside = Math.max(CLAP_MEETS, far)
      put(foe, 0, { x: aim.x - aside, y: aim.y })
      put(foe, 1, { x: aim.x + aside, y: aim.y })
      if (aside > CLAP_MEETS) return false
      antic(foe, run, "claps", aim)
      return true
    },
  },
  /** Goes to get his lamp back. That hand is all that there is of him then. */
  fetch: {
    windupSteps: 42,
    restSteps: 4,
    aim(foe, run) {
      const lamp = lampIn(run)
      if (lamp) moveHand(foe, 0, { x: lamp.x, y: lamp.y - 60 }, 34)
    },
    strike(foe, run) {
      const lamp = lampIn(run)
      if (!lamp || lamp.state !== "loose") return true
      moveHand(foe, 0, { x: lamp.x, y: lamp.y - 60 }, 40)
      const { x, y } = hollowOf(foe).hands[0]
      if (Math.hypot(lamp.x - x, lamp.y - 60 - y) > 40) return false
      setState(lamp, "held")
      antic(foe, run, "takes", lamp)
      return true
    },
  },
}

/** What he does with nothing but the lamp harms nobody. */
export const isKind = ({ attack }: Foe) => attack === "fetch"
