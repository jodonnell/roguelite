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

const WIDTH = 190
const SWOOP: Swoop = {
  aside: 370,
  above: 380,
  hoverSpeed: 8,
  acceleration: 0.16,
  rearSpeed: 9,
  least: 100,
  most: 690,
  waits: 8,
  speed: 20,
  gathers: 7,
  beyond: 1.6 * CELL,
  skims: 20,
}
/**
 * In which step of its wind-up it does what: it has seen some dirt, throws its brushes up
 * and back, and holds them there with its mouth wide open. Then it tips over.
 */
export const WINDUP = { rears: 6, holds: 26, tips: 44, goes: 55 } as const
/** It sits there, empty, and coughs. Once it is struck down it takes longer. */
const SITS = 74
const SITS_DOWNED = 104
/** So long before it goes up again it beats its brushes. */
export const LIFTS = 16
const SINKS = 9

/** Its brushes reach so far beside it, up and down, as they are spread, by what it does. */
const SPREADS = {
  idle: { aside: 54, up: 126, down: 20 },
  windup: { aside: 90, up: 150, down: 26 },
  strike: { aside: 60, up: 98, down: 50 },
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
  health: 34,
  weight: 1,
  touch: 13,
  flies: true,
  gold: 9,
  oneAtATime: true,
  enough: 1,
  // Those that one looks down at, while it is up there.
  goesWith: ["candleback", "sloshpot", "yolkel", "lumbago", "leaflet"],
  parts: brushesOf,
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
        const { rears, holds, goes } = WINDUP
        const isRising = foe.moodSteps > rears && foe.moodSteps < holds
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
