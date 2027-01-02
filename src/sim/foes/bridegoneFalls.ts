import type { Box } from "@/src/sim/body"
import { CELL, type Grid } from "@/src/sim/grid"
import type { Piece } from "@/src/sim/furniture/piece"
import type { Run } from "@/src/sim/state"
import {
  flightOf,
  leapTo,
  onRoof,
  piecesOf,
  roofAt,
  setFlight,
  type Spot,
} from "./bridegoneWays"
import { type Foe, setMood } from "./foe"

/*
 * The kettles that the Bridegone drags behind him, and all that has him fall: he is
 * tripped by them, hit by his own slipper, dropped from a line, tied up in his own
 * string, or floored by enough blows in a row.
 */

/** For how many steps he lies there. */
export const FALLS = {
  tripped: 110,
  dropped: 110,
  booted: 80,
  floored: 90,
  tied: 140,
} as const
export type FallName = keyof typeof FALLS
export const isFallName = (name: string): name is FallName => name in FALLS
export const isDown = ({ attack }: Foe) => isFallName(attack)

export const ROPE = 190
/** As he bolts, the string pays out for so long, and the kettles lie where they were. */
const SLACK = 30
/** Then it snaps tight, and brings them up to him so fast. */
const REELS = 16
const PULL = 1.2
/** Where the string is tied to him, over his feet. */
const KNOT = 84
export const KETTLES = { width: 104, height: 62 }
/** He falls so far ahead, over his own feet. */
const SPRAWLS = 1.9 * CELL
const FALL_SPEED = 9
const SLIDES = 6 * CELL

export const kettleBox = ({ x, y }: Spot): Box => ({
  left: x - KETTLES.width / 2,
  right: x + KETTLES.width / 2,
  top: y - KETTLES.height,
  bottom: y,
})

/** What he does by himself, such as an antic, for whoever shows it. */
export const antic = (foe: Foe, run: Run, what: string) =>
  run.events.push({
    type: "antic",
    foe: foe.kind,
    what,
    x: foe.x,
    y: foe.y - foe.height / 2,
  })

const isSlackening = (foe: Foe) =>
  foe.attack === "bolt" && foe.moodSteps < SLACK && !flightOf(foe).isLong

/** Has the kettles come after him, as far as the string goes. */
export const dragKettles = (foe: Foe, floor: (x: number) => number) => {
  const { kettles, falls, isHugged, rope: had } = flightOf(foe)
  const knot = { x: foe.x + foe.vx, y: foe.y + foe.vy - KNOT }
  if (isHugged) {
    const at = { x: knot.x + foe.facing * 50, y: knot.y + 4 }
    setFlight(foe, { wasKettles: kettles, kettles: at, falls: 0 })
    return
  }
  const isPayingOut = isSlackening(foe)
  const rope = isPayingOut ? Infinity : Math.max(ROPE, had - REELS)
  let speed = falls + PULL
  let { x, y } = { x: kettles.x, y: kettles.y + speed }
  const far = Math.hypot(x - knot.x, y - knot.y)
  if (far > rope) {
    x = knot.x + ((x - knot.x) / far) * rope
    y = knot.y + ((y - knot.y) / far) * rope
  }
  const ground = floor(x)
  if (y >= ground) {
    y = ground
    speed = 0
  }
  // The string takes them up, and then they fall anew.
  const fell = Math.max(0, Math.min(speed, y - kettles.y))
  setFlight(foe, { wasKettles: kettles, kettles: { x, y }, falls: fell })
  setFlight(foe, { rope: isPayingOut ? Math.max(ROPE, far) : rope })
}

/** After a run or a leap the string stays tight for a moment. */
const TIGHT_FOR = 24
/** Whether a blow at the kettles pulls him off his feet now: while they follow him. */
export const isTaut = (foe: Foe): boolean => {
  const { attack, mood, moodSteps } = foe
  const { isHugged, isLong } = flightOf(foe)
  if (isHugged || isDown(foe)) return false
  if (attack === "bolt") return isLong
  if (attack !== "feet" && attack !== "spring") return false
  return mood === "strike" || (mood === "rest" && moodSteps < TIGHT_FOR)
}

/** Nobody lies well on a slope: the nearest place where he lies level. */
const flatNear = (grid: Grid, x: number): Spot => {
  for (let aside = 0; aside < SLIDES; aside += CELL / 2) {
    for (const at of [x - aside, x + aside]) {
      const y = roofAt(grid, at)
      const isLevel = [-90, 90].every((far) => roofAt(grid, at + far) === y)
      if (y !== null && isLevel) return { x: at, y }
    }
  }
  return onRoof(grid, x)
}

/** He falls flat on his face, wherever he is, and for so long everybody can get at him. */
export const fallFlat = (foe: Foe, run: Run, how: FallName) => {
  const { grid } = run.rooms[run.at]
  antic(foe, run, how)
  foe.attack = how
  setMood(foe, "rest")
  foe.safeSteps = 0
  const to = flatNear(grid, foe.x + foe.facing * SPRAWLS)
  leapTo(foe, { ...to, on: null }, FALL_SPEED, 16)
  const isOver = { goal: null, isHugged: false }
  setFlight(foe, { ...isOver, had: foe.health, shaken: 0 })
}

const himIn = ({ rooms, at }: Run): Foe | undefined =>
  rooms[at].foes.find(({ kind, flight }) => kind === "bridegone" && flight)

export const standsOn = (run: Run, { id }: Piece): boolean => {
  const flight = himIn(run)?.flight
  return flight?.on === id && !flight.leap
}

/** What he stands on was struck: a post of his line, or his chimney. */
export const dropFrom = (run: Run, piece: Piece) => {
  const him = himIn(run)
  if (him && standsOn(run, piece)) fallFlat(him, run, "dropped")
}

export const isSlack = (run: Run, id: number | null): boolean =>
  piecesOf(run, "washLine").some(
    (line) => line.id === id && line.state === "slack",
  )
