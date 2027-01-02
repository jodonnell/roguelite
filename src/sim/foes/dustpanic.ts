import { sinOf } from "@/src/sim/angles"
import { CELL } from "@/src/sim/grid"
import { type Foe, type FoeKind, type Part, setMood, turnToHero } from "./foe"
import { isDown, lieOn, restedFor, stayDown } from "./liesOn"
import {
  dive,
  DOWNED,
  hang,
  hasRoomToDive,
  letGo,
  liftOff,
  sinkDown,
  strikeDown,
  type Swoop,
} from "./swoop"

const WIDTH = 190
const SWOOP: Swoop = {
  aside: 370,
  above: 330,
  hoverSpeed: 6,
  acceleration: 0.13,
  least: 200,
  most: 620,
  waits: 16,
  speed: 20,
  gathers: 7,
  beyond: 1.6 * CELL,
  skims: 20,
}
/**
 * In which step of its wind-up it does what: it has seen some dirt, throws its brushes up
 * and back, and holds them there with its mouth wide open. Then it tips over.
 */
export const WINDUP = { rears: 8, holds: 30, tips: 50, goes: 62 } as const
const REARS_UP = 3.4
/** It sits there, empty, and coughs. Once it is struck down it takes longer. */
export const SITS = 74
export const SITS_DOWNED = 104
/** So long before it goes up again it beats its brushes. */
export const LIFTS = 16
const SINKS = 9

/** Its brushes reach so far beside it, up and down, as they are spread, by what it does. */
const SPREADS = {
  idle: { aside: 54, up: 126, down: 20 },
  windup: { aside: 90, up: 150, down: 26 },
  strike: { aside: 60, up: 98, down: 34 },
  rest: { aside: 72, up: 98, down: 0 },
} as const

const brushesOf = (foe: Foe): Part[] => {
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
 * A dustpan that flies with its two brushes, and takes everybody for dirt. It rears up, and
 * then it sweeps through where the hero was. What it has swept up instead makes it cough:
 * then it sits on the floor. A blow that meets it strikes it out of the air.
 */
export const dustpanic: FoeKind = {
  name: "Dustpanic",
  mark: "+",
  width: WIDTH,
  height: 104,
  health: 30,
  weight: 1,
  touch: 17,
  flies: true,
  gold: 9,
  oneAtATime: true,
  enough: 2,
  // Those that one looks down at, while it is up there.
  goesWith: ["candleback", "sloshpot", "yolkel", "lumbago", "leaflet"],
  parts: brushesOf,
  fits: hasRoomToDive,
  softness: ({ mood, attack }) =>
    mood === "strike" || attack === DOWNED ? 1.5 : 1,
  onHit: stayDown,
  feels(foe, run, { direction }) {
    if (!strikeDown(foe, direction)) return
    const { x, y, height } = foe
    const at = { x, y: y - height / 2 }
    run.events.push({ type: "antic", foe: "dustpanic", what: "downed", ...at })
  },
  act(foe, run) {
    lieOn(foe)
    switch (foe.mood) {
      case "idle":
        foe.attack = ""
        hang(foe, run, SWOOP, sinOf(foe.moodSteps / 16) * 30)
        break
      case "windup": {
        turnToHero(foe, run)
        const isRearing =
          foe.moodSteps > WINDUP.rears && foe.moodSteps < WINDUP.holds
        foe.vx += ((isRearing ? -foe.facing * 2.4 : 0) - foe.vx) * 0.25
        foe.vy += ((isRearing ? -REARS_UP : 0) - foe.vy) * 0.25
        if (foe.moodSteps >= WINDUP.goes) letGo(foe, run, SWOOP)
        break
      }
      case "strike":
        if (dive(foe, SWOOP)) setMood(foe, "rest")
        break
      case "rest": {
        const isDowned = foe.attack === DOWNED
        sinkDown(foe, SWOOP, isDowned ? SINKS * 2 : SINKS)
        const sits = isDowned ? SITS_DOWNED : SITS
        liftOff(foe, sits - foe.moodSteps)
        if (foe.moodSteps < sits) break
        setMood(foe, "idle")
        break
      }
    }
  },
}

/** For how long it has sat there, and for how long it still does, or null if it doesn't. */
export const sittingOf = (
  foe: Foe,
): Readonly<{ since: number; left: number }> | null => {
  if (!isDown(foe)) return null
  const since = restedFor(foe)
  return {
    since,
    left: (foe.attack === DOWNED ? SITS_DOWNED : SITS) - since,
  }
}
