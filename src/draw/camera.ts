import { SCREEN_HEIGHT, SCREEN_WIDTH } from "@/src/sim/grid"
import type { Screen } from "@/src/sim/rooms/template"
import type { Run } from "@/src/sim/state"

type Place = { x: number; y: number }

/** Places where the camera may be: anywhere from one corner to the other. */
type Area = Readonly<{
  left: number
  right: number
  top: number
  bottom: number
}>

/** So far it looks ahead of the hero, and so fast it turns round to do so. */
const LOOK_AHEAD = 170
const TURN_PART = 0.035
/** The floor that the hero stands on is so far down in the picture. */
const FLOOR_AT = 0.66 * SCREEN_HEIGHT
/** A jump up to so high over the floor doesn't move the picture. */
const JUMP_ROOM = 250
/** It looks so many steps ahead of a fall. */
const FALL_AHEAD = 9
/** The part of the way that it goes in a step. */
const FOLLOW_ASIDE = 0.11
const FOLLOW_UP = 0.085
const FOLLOW_FALL = 0.16
const LEAST_SPEED = 1.5
const MOST_SPEED = 28
/** It hurries, so many times as fast, if the hero gets nearer to the edge than this. */
const MOST_HURRY = 4
const MARGIN_ASIDE = 330
const MARGIN_TOP = 120
const MARGIN_BOTTOM = 150

const clamp = (value: number, from: number, to: number) =>
  Math.max(from, Math.min(to, value))

/** All places from which nothing is seen that isn't a part of the room. */
const areasOf = (screens: readonly Screen[]): Area[] => {
  const isThere = (column: number, row: number) =>
    screens.some((one) => one.column === column && one.row === row)
  return screens.flatMap(({ column, row }) => {
    const hasRight = isThere(column + 1, row)
    const hasBelow = isThere(column, row + 1)
    const areaTo = (right: number, down: number): Area => ({
      left: column * SCREEN_WIDTH,
      right: (column + right) * SCREEN_WIDTH,
      top: row * SCREEN_HEIGHT,
      bottom: (row + down) * SCREEN_HEIGHT,
    })
    if (hasRight && hasBelow && isThere(column + 1, row + 1)) {
      return [areaTo(1, 1)]
    }
    return [
      areaTo(0, 0),
      ...(hasRight ? [areaTo(1, 0)] : []),
      ...(hasBelow ? [areaTo(0, 1)] : []),
    ]
  })
}

const nearestIn = ({ left, right, top, bottom }: Area, { x, y }: Place) => ({
  x: clamp(x, left, right),
  y: clamp(y, top, bottom),
})
const farBetween = (a: Place, b: Place) =>
  Math.abs(a.x - b.x) + Math.abs(a.y - b.y)

/** How far the hero is from where it can be seen well, if this is shown. */
const farOutside = ({ x, y }: Place, { hero }: Run, stepsAhead: number) => {
  const aside = hero.x + hero.vx * stepsAhead - x
  const down = hero.y + hero.vy * stepsAhead - y
  const beyond = (value: number, from: number, to: number) =>
    Math.abs(value - clamp(value, from, to))
  return (
    beyond(aside, MARGIN_ASIDE, SCREEN_WIDTH - MARGIN_ASIDE) +
    beyond(down, MARGIN_TOP + hero.height, SCREEN_HEIGHT - MARGIN_BOTTOM)
  )
}
/** Round a corner it is better to see the hero than to be near the wish. */
const SEEN_WORTH = 4

const nearestTo = (areas: readonly Area[], wish: Place, run: Run): Place => {
  const costOf = (place: Place) =>
    farBetween(place, wish) + SEEN_WORTH * farOutside(place, run, FALL_AHEAD)
  return areas
    .map((area) => nearestIn(area, wish))
    .reduce((best, place) => (costOf(place) < costOf(best) ? place : best))
}

const approach = (from: number, to: number, most: number) =>
  from + clamp(to - from, -most, most)

export type Camera = Readonly<{
  /** Follows the hero by one step. */
  step: (run: Run) => void
  /** The top left corner of what is seen, somewhere between two steps. */
  at: (alpha: number) => Readonly<Place>
}>

/**
 * Follows the hero through a room that is larger than a screen. It looks a little
 * ahead, keeps still in a jump, and shows nothing but the room.
 */
export const createCamera = (): Camera => {
  let seen: { run: Run; at: number } | null = null
  let areas: readonly Area[] = []
  let now: Place = { x: 0, y: 0 }
  let was: Place = now
  let ahead = 0
  let floor = 0

  const wishFor = ({ hero }: Run): Place => {
    if (hero.isGrounded || hero.y > floor) floor = hero.y
    floor = Math.min(floor, hero.y + JUMP_ROOM)
    ahead += (hero.facing * LOOK_AHEAD - ahead) * TURN_PART
    const falls = hero.isGrounded ? 0 : Math.max(0, hero.vy)
    const isBelow = hero.y >= floor
    return {
      x: hero.x + ahead - SCREEN_WIDTH / 2,
      y: floor + (isBelow ? falls * FALL_AHEAD : 0) - FLOOR_AT,
    }
  }

  /** Goes this far, but only through places where it may be. */
  const go = (to: Place, { vy }: Run["hero"]): Place => {
    const isIn = (place: Place) =>
      areas.some((area) => farBetween(nearestIn(area, place), place) < 0.01)
    // Round a corner it has to finish the one way first, so it hurries there.
    const isStraight =
      isIn({ x: to.x, y: now.y }) && isIn({ x: now.x, y: to.y })
    const far = farBetween(now, to)
    const part = to.y > now.y && vy > 0 ? FOLLOW_FALL : FOLLOW_UP
    const speedOf = (left: number, part: number) =>
      clamp((isStraight ? Math.abs(left) : far) * part, LEAST_SPEED, MOST_SPEED)
    const aside = {
      x: approach(now.x, to.x, speedOf(to.x - now.x, FOLLOW_ASIDE)),
      y: now.y,
    }
    const first = isIn(aside) ? aside : now
    const both = {
      x: first.x,
      y: approach(now.y, to.y, speedOf(to.y - now.y, part)),
    }
    return isIn(both) ? both : first
  }

  /** Goes on, and hurries if the hero is about to get out of the picture. */
  const follow = (wish: Place, run: Run): Place => {
    const before = now
    for (let i = 0; i < MOST_HURRY; i += 1) {
      now = go(wish, run.hero)
      if (farOutside(now, run, 0) === 0) break
    }
    const next = now
    now = before
    return next
  }

  return {
    step(run) {
      const isNew = seen?.run !== run || seen.at !== run.at
      if (isNew) {
        seen = { run, at: run.at }
        areas = areasOf(run.rooms[run.at].screens)
        ahead = run.hero.facing * LOOK_AHEAD
        floor = run.hero.y
      }
      const wish = nearestTo(areas, wishFor(run), run)
      const next = isNew ? wish : follow(wish, run)
      was = isNew ? next : now
      now = next
    },
    at: (alpha) => ({
      x: was.x + (now.x - was.x) * alpha,
      y: was.y + (now.y - was.y) * alpha,
    }),
  }
}
