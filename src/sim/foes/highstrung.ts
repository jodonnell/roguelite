import { sinOf } from "@/src/sim/angles"
import { CELL } from "@/src/sim/grid"
import { type Foe, type FoeKind, type Part, setMood } from "./foe"
import { isDown, lieOn, restedFor, stayDown } from "./liesOn"
import {
  dive,
  DOWNED,
  flingUp,
  hang,
  hasRoomToDive,
  letGo,
  liftOff,
  rearUp,
  sinkDown,
  strikeDown,
  type Swoop,
  tumble,
} from "./swoop"

const WIDTH = 156
const HEIGHT = 124
const SWOOP: Swoop = {
  aside: 420,
  above: 385,
  hoverSpeed: 8.5,
  acceleration: 0.14,
  rearSpeed: 9,
  least: 110,
  most: 700,
  waits: 8,
  speed: 23,
  gathers: 9,
  beyond: 1.8 * CELL,
  skims: 14,
}
/**
 * In which step of its wind-up it does what: it feels a tug at the string that isn't there,
 * lets the wind take it up and back, and stands there taut. Then it folds itself narrow.
 */
export const WINDUP = { tugs: 8, taut: 28, folds: 46, goes: 58 } as const
/** In this part of its rest the wind has left it, and it floats down like a leaf. */
export const FLOATS = 22
const LIES = 88
const LIES_DOWNED = 112
/** So long before it goes up again the wind comes back. */
export const LIFTS = 18
const SINKS = 8

/** What of it reaches out over its body: its cross and its bows, by what it does. */
const SPREADS = {
  idle: { aside: 60, up: 84, down: 90 },
  windup: { aside: 84, up: 112, down: 120 },
  strike: { aside: 124, up: 122, down: 30 },
  rest: { aside: 84, up: 112, down: 0 },
} as const

const sailOf = (foe: Foe): Part[] => {
  const { aside, up, down } = SPREADS[foe.mood]
  const { x, y, width, height } = foe
  const larger = width / WIDTH
  const far = width / 2 + aside * larger
  const box = {
    left: x - far,
    right: x + far,
    top: y - height - up * larger,
    bottom: y + down * larger,
  }
  return [{ box, hurts: false }]
}

/**
 * A kite that has bitten through its own string, and still feels it tug. It lets the wind
 * rear it up, and stoops through where the hero was. Down there is no wind, and so it lies
 * limp for a while. A blow that meets it strikes it out of the air.
 */
export const highstrung: FoeKind = {
  name: "Highstrung",
  mark: "!",
  width: WIDTH,
  height: HEIGHT,
  health: 44,
  weight: 0.9,
  touch: 18,
  flies: true,
  gold: 13,
  oneAtATime: true,
  enough: 3,
  // Those that keep one on the floor, where it comes down.
  goesWith: [
    "lonesole",
    "tapewyrm",
    "hatboa",
    "rodomontade",
    "buttress",
    "dandelord",
    "omnibus",
    "rubric",
    "alphabite",
  ],
  parts: sailOf,
  fits: hasRoomToDive,
  softness: ({ mood, attack }) =>
    mood === "strike" || attack === DOWNED ? 1.5 : 1,
  onHit: stayDown,
  feels(foe, run, { direction }) {
    if (!strikeDown(foe, direction)) {
      flingUp(foe)
      return
    }
    const { x, y, height } = foe
    const at = { x, y: y - height / 2 }
    run.events.push({ type: "antic", foe: "highstrung", what: "downed", ...at })
  },
  act(foe, run) {
    lieOn(foe)
    switch (foe.mood) {
      case "idle": {
        foe.attack = ""
        // It is never quite still up there, and pulls at nothing.
        const bob =
          sinOf(foe.moodSteps / 11) * 26 + sinOf(foe.moodSteps / 5) * 8
        hang(foe, run, SWOOP, bob)
        break
      }
      case "windup": {
        const { tugs, taut, goes } = WINDUP
        const isRising = foe.moodSteps > tugs && foe.moodSteps < taut
        rearUp(foe, run, SWOOP, isRising)
        if (foe.moodSteps >= goes) letGo(foe, run, SWOOP)
        break
      }
      case "strike":
        if (dive(foe, SWOOP)) setMood(foe, "rest")
        break
      case "rest": {
        const isDowned = foe.attack === DOWNED
        if (isDowned) tumble(foe, SWOOP)
        else sinkDown(foe, SWOOP, SINKS)
        const lies = isDowned ? LIES_DOWNED : LIES
        liftOff(foe, lies - foe.moodSteps)
        if (foe.moodSteps < lies) break
        setMood(foe, "idle")
        break
      }
    }
  },
}

/** For how long it has lain there, and for how long it still does, or null if it doesn't. */
export const lyingOf = (
  foe: Foe,
): Readonly<{ since: number; left: number }> | null => {
  if (!isDown(foe)) return null
  const since = restedFor(foe)
  return {
    since,
    left: (foe.attack === DOWNED ? LIES_DOWNED : LIES) - since,
  }
}
