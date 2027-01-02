import { middleOf } from "@/src/sim/body"
import type { Foe } from "@/src/sim/foes/foe"
import { CELL, type Grid } from "@/src/sim/grid"
import type { Screen } from "@/src/sim/rooms/template"
import { isWon } from "@/src/sim/room"
import { isFoeInSight, isInSight, type Near, nearOf } from "@/src/sim/sight"
import type { Run } from "@/src/sim/state"
import { kindOf } from "@/src/sim/stepFoes"
import { STAGE_HEIGHT, STAGE_WIDTH } from "./size"

/*
 * From where a room is seen. The camera is soft, and as still as it can be: it
 * goes only when the hero leaves the middle of the picture, and in a fight only
 * if somebody would be out of sight. A room of one screen is always seen whole.
 */

export type Camera = Readonly<{
  /** The place of the room that is in the middle of the picture. */
  x: number
  y: number
  scale: number
  /**
   * How far the eye leans to the side. The ground stays where it is, and what is
   * behind it moves a little.
   */
  leanX: number
  leanY: number
}>

/** The hero may go so far from where the camera looks before it follows. */
const LOOSE = { x: 45, y: 60 }
/** Under the floor there is less to see than above it. */
const ABOVE = 160
/** A jump up to so high over the floor doesn't move the picture. */
const JUMP_ROOM = 250
/** It looks so many steps ahead of a fall. */
const FALL_AHEAD = 9
/** It looks ahead of the hero, more so when it runs. */
const AHEAD = 140
const AHEAD_BY_SPEED = 9
const AHEAD_SPEED = 0.03
/** In a fight the hero may go as near to the edge as this. */
const FIGHT_EDGE = { x: 420, y: 250 }
/** Nearer than this it never comes to the edge, however fast it is. */
const LEAST_EDGE = { x: 230, y: 170 }
/** The same while it goes round a corner, as that takes longer. */
const CORNER_EDGE = { x: 420, y: 330 }
/** It hurries to keep it there: by so much, and so many times in a step. */
const HURRY = 27
const MOST_HURRY = 4
/** It gets faster by at most so much in a step, or it would snap after who falls. */
const SPEED_UP = 3
/** And slower by at most so much more. */
const SLOW_DOWN = 6
/** But for who would be so near to the edge, or out of the picture: the farther, the more. */
const URGE = 0.3
const MOST_SPEED_UP = 14
/** Whoever is put down elsewhere by so much is looked at there at once. */
const LOST = 500
const LAST_EDGE = { x: 90, y: 75 }
/** Round a corner it goes a little too far, and is stopped by the wall. */
const PAST_CORNER = 80
/** How stiff the springs are that hold it. Both come to rest without a swing. */
const STIFF = 0.0072
const STIFF_IN_FIGHT = 0.0036
const SCALE_SPEED = 0.022
/** Who runs away is looked at so many steps ahead, or the soft camera would lose him. */
const FLEES_AHEAD = 20

/** Scales, by how much room there is around the hero. */
const HALL_SCALE = 0.86
const NOOK_SCALE = 1.14
/** Foes farther away than this don't count. */
const FIGHT_REACH = 1500
const LEAST_FIGHT_SCALE = 0.84
const FIGHT_BORDER = 200
/** Whoever may attack is at least so far inside the picture. */
const SEEN_BORDER = 130

/**
 * How near it is where the picture is nearer: see `near` in the address. All are scales:
 * with nobody about, in a fight at the farthest, and in a small room of traps. In the hall
 * of a lord it goes from the first of its two, if both are at the ends, to the second.
 * `SIGHTS` in the rules has to fit to `fight`, or who attacks would be out of the picture.
 */
type NearView = Readonly<{
  peace: number
  fight: number
  traps: number
  lords: readonly [number, number]
}>
const NEAR_VIEWS: Readonly<Record<Exclude<Near, 0>, NearView>> = {
  1: { peace: 1.2, fight: 1.12, traps: 1.05, lords: [1, 1.1] },
  2: { peace: 1.65, fight: 1.4, traps: 1.2, lords: [1, 1.5] },
  3: { peace: 2.05, fight: 1.75, traps: 1.45, lords: [1, 1.75] },
}
/** How much larger than the stage a room is shown, with nobody about. */
export const scaleFor = (near: Near): number =>
  near === 0 ? 1 : NEAR_VIEWS[near].peace

/** Great halls are shown from a little farther away, and nooks as all the rest. */
const NEAR_HALL = 0.92
/** So far inside the picture is the middle of a foe, and all that a lord is. */
const NEAR_BORDER = { x: 110, y: 90 }
/** In a fight the hero may go so far from the middle before it follows. */
const NEAR_LOOSE = { x: 170, y: 90 }
/** All that holds the hero off the edges was made for this scale. */
const EDGES_FOR = 1.2
/** It comes nearer again only if that was fine for so long, and goes back at once. */
const HOLDS_STEPS = 100
/** A lord is here and there, and back again soon. */
const HOLDS_FOR_LORDS = 140
/** Less is seen under who falls, so it looks farther ahead than `FALL_AHEAD`. */
const NEAR_FALL_AHEAD = 24
/** Less than this isn't worth it. */
const SAME_SCALE = 0.02
const STIFF_SCALE = 0.003

const LEAN = { x: 130, y: 70 }
const LEAN_SPEED = 0.035

const clamp = (value: number, from: number, to: number) =>
  from > to ? (from + to) / 2 : Math.max(from, Math.min(to, value))

const placeOfFoe = (foe: Foe): Place => {
  const { x, y } = middleOf(foe)
  return { x: foe.flight ? x + foe.vx * FLEES_AHEAD : x, y }
}

type Size = Readonly<{ width: number; height: number }>
export const sizeOfRoom = (grid: Grid): Size => ({
  width: grid[0].length * CELL,
  height: grid.length * CELL,
})

type Place = Readonly<{ x: number; y: number }>
type Area = Readonly<{
  left: number
  right: number
  top: number
  bottom: number
}>

/** All places from which nothing is seen that isn't a part of the room. */
const areasOf = (screens: readonly Screen[]) => {
  const isThere = (column: number, row: number) =>
    screens.some((one) => one.column === column && one.row === row)
  const columns = Math.max(...screens.map(({ column }) => column)) + 1
  const rows = Math.max(...screens.map(({ row }) => row)) + 1
  const isFull = screens.length === columns * rows
  const parts = isFull
    ? [{ column: 0, row: 0, right: columns, down: rows }]
    : screens.flatMap(({ column, row }) => {
        const hasRight = isThere(column + 1, row)
        const hasBelow = isThere(column, row + 1)
        const isSquare = hasRight && hasBelow && isThere(column + 1, row + 1)
        const from = { column, row }
        if (isSquare) return [{ ...from, right: 2, down: 2 }]
        return [
          { ...from, right: 1, down: 1 },
          ...(hasRight ? [{ ...from, right: 2, down: 1 }] : []),
          ...(hasBelow ? [{ ...from, right: 1, down: 2 }] : []),
        ]
      })
  /** Where the middle of the picture may be, if it is shown at this scale. */
  const at = (scale: number) => {
    const wide = STAGE_WIDTH / 2 / scale
    const high = STAGE_HEIGHT / 2 / scale
    return parts.map(({ column, row, right, down }): Area => ({
      left: column * STAGE_WIDTH + wide,
      right: (column + right) * STAGE_WIDTH - wide,
      top: row * STAGE_HEIGHT + high,
      bottom: (row + down) * STAGE_HEIGHT - high,
    }))
  }
  return {
    size: { width: columns * STAGE_WIDTH, height: rows * STAGE_HEIGHT },
    /** So small that no picture is larger than any part of the room. */
    leastScale: isFull ? 1 / Math.min(columns, rows) : 1,
    at,
  }
}
type Areas = ReturnType<typeof areasOf>

const nearestIn = (
  { left, right, top, bottom }: Area,
  { x, y }: Place,
): Place => ({ x: clamp(x, left, right), y: clamp(y, top, bottom) })
const farBetween = (a: Place, b: Place) =>
  Math.abs(a.x - b.x) + Math.abs(a.y - b.y)
const isIn = (areas: readonly Area[], place: Place) =>
  areas.some((area) => farBetween(nearestIn(area, place), place) < 0.01)
const nearestOf = (
  areas: readonly Area[],
  costOf: (place: Place) => number,
  wish: Place,
): Place =>
  areas
    .map((area) => nearestIn(area, wish))
    .reduce((best, place) => (costOf(place) < costOf(best) ? place : best))

/** Goes from one place to another, but along the walls and not through them. */
const slide = (areas: readonly Area[], from: Place, to: Place): Place => {
  if (isIn(areas, to)) return to
  const own = areas.filter((area) => isIn([area], from))
  if (own.length === 0) return nearestOf(areas, (at) => farBetween(at, to), to)
  return nearestOf(own, (at) => farBetween(at, to), to)
}

/** As far as one gets from a place, one way: from each area on into the next. */
const wallFrom = (areas: readonly Area[], from: Place, way: Place): Place => {
  const beyond = 1e6
  let at = from
  for (let i = 0; i < areas.length; i += 1) {
    const to = slide(areas, at, {
      x: at.x + way.x * beyond,
      y: at.y + way.y * beyond,
    })
    if (farBetween(to, at) < 0.01) break
    at = to
  }
  return at
}

/** How many cells are free from a place on, one way. */
const freeFrom = (
  grid: Grid,
  column: number,
  row: number,
  right: number,
  down: number,
) => {
  let steps = 0
  while (
    steps < 40 &&
    (grid[row + down * steps]?.[column + right * steps] ?? "solid") !== "solid"
  ) {
    steps += 1
  }
  return steps
}

/** Wider in a great hall, closer in a nook. */
const scaleAt = (grid: Grid, x: number, y: number) => {
  const column = Math.floor(x / CELL)
  const row = Math.floor(y / CELL)
  const up = freeFrom(grid, column, row, 0, -1)
  const wide =
    freeFrom(grid, column, row, -1, 0) + freeFrom(grid, column, row, 1, 0)
  if (up >= 12 && wide >= 26) return HALL_SCALE
  if (up <= 6 && wide <= 16) return NOOK_SCALE
  return 1
}

/** How high up the next ground is under a place, as far down as it would look. */
const groundUnder = (grid: Grid, x: number, y: number) => {
  const row = Math.ceil(y / CELL)
  const column = Math.floor(x / CELL)
  let to = row
  while (to < grid.length && grid[to][column] === "empty") to += 1
  return to * CELL
}

type Body = Readonly<{ x: number; y: number; height: number }>

/** All that a fight is about: the hero, and the foes that are near. */
const foesAround = (hero: Body, foes: readonly Foe[]) => {
  const here = middleOf(hero)
  return foes.filter((foe) => {
    const { x, y } = middleOf(foe)
    return Math.hypot(x - here.x, y - here.y) < FIGHT_REACH
  })
}

/** As close to `at` as it can be with the hero away from the edges. */
const withHero = (
  at: { x: number; y: number },
  hero: { x: number; y: number },
  scale: number,
  edge: { x: number; y: number },
) => {
  const wide = STAGE_WIDTH / 2 / scale - edge.x
  const high = STAGE_HEIGHT / 2 / scale - edge.y
  return {
    x: clamp(at.x, hero.x - wide, hero.x + wide),
    y: clamp(at.y, hero.y - high, hero.y + high),
  }
}

/** At which scale all of these are in the picture, so far from its edges. */
const fittingFor = (
  all: readonly Place[],
  border: number,
  borderY: number = border,
) => {
  const across = all.map(({ x }) => x)
  const down = all.map(({ y }) => y)
  return Math.min(
    STAGE_WIDTH / (Math.max(...across) - Math.min(...across) + border * 2),
    STAGE_HEIGHT / (Math.max(...down) - Math.min(...down) + borderY * 2),
  )
}

/** As close to `at` as it can be with all of these in the picture. */
const withAll = (
  at: Place,
  all: readonly Place[],
  scale: number,
  border: Place = { x: SEEN_BORDER, y: SEEN_BORDER },
): Place => {
  const wide = STAGE_WIDTH / 2 / scale - border.x
  const high = STAGE_HEIGHT / 2 / scale - border.y
  const across = all.map(({ x }) => x)
  const down = all.map(({ y }) => y)
  return {
    x: clamp(at.x, Math.max(...across) - wide, Math.min(...across) + wide),
    y: clamp(at.y, Math.max(...down) - high, Math.min(...down) + high),
  }
}

/** Round a corner it is better to see the hero than to be near the wish. */
const SEEN_WORTH = 4

/** From so much nearer all is seen, but for the halls of lords and small rooms of traps. */
let nearer = 1.2
export const zoomIn = (by: number) => {
  nearer = clamp(by, 1, 2)
}

/** Nearer only after a while in which that was fine all the time, or it would pump. */
const createHold = () => {
  let held = 1
  let steps = 0
  let most = Infinity
  return {
    begin(scale: number) {
      held = scale
      steps = 0
      most = Infinity
    },
    step(scale: number, holds: number) {
      if (scale <= held + SAME_SCALE) {
        held = Math.min(held, scale)
        steps = 0
        most = Infinity
      } else {
        steps += 1
        most = Math.min(most, scale)
        if (steps > holds) this.begin(most)
      }
      return held
    },
  }
}

const isLordsHall = ({ at, castle }: Run) =>
  at === castle.boss || at === castle.lodger

/** All of a lord has to be seen, and of anybody else that it is there. */
const placesOf = (foe: Foe): readonly Place[] => {
  if (!kindOf(foe.kind).isBoss) return [middleOf(foe)]
  const { x, y, width, height } = foe
  return [
    { x: x - width / 2, y: y - height },
    { x: x + width / 2, y },
  ]
}

export const createCamera = () => {
  let now: Camera = {
    x: STAGE_WIDTH / 2,
    y: STAGE_HEIGHT / 2,
    scale: 1,
    leanX: 0,
    leanY: 0,
  }
  let was = now
  let speed = { x: 0, y: 0 }
  let ahead = 0
  let floor = 0
  let shown: { run: Run; at: number; areas: Areas } | null = null
  const hold = createHold()
  let scaleSpeed = 0

  /** Where it looks with nobody about: ahead of the hero, and to where that lands. */
  const restAt = (
    { hero, rooms, at: here }: Run,
    fallAhead = FALL_AHEAD,
  ): Place => {
    const falls = hero.isGrounded ? 0 : Math.max(0, hero.vy)
    const at = {
      x: middleOf(hero).x + ahead,
      // Never below where it lands, or it would have to come up again.
      y:
        (hero.y >= floor
          ? Math.max(
              floor,
              Math.min(
                floor + falls * fallAhead,
                groundUnder(rooms[here].grid, hero.x, hero.y),
              ),
            )
          : floor) - ABOVE,
    }
    return {
      x: clamp(now.x, at.x - LOOSE.x, at.x + LOOSE.x),
      y: clamp(now.y, at.y - LOOSE.y, at.y + LOOSE.y),
    }
  }

  /** The same as `wishOf`, for a picture that is nearer. */
  const nearWishOf = (
    run: Run,
    { size: room, leastScale }: Areas,
    { peace, fight, traps, lords }: NearView,
    isNew: boolean,
  ) => {
    const { grid, foes, siege, traps: inside } = run.rooms[run.at]
    const hero = middleOf(run.hero)
    const isOneScreen = room.width <= STAGE_WIDTH && room.height <= STAGE_HEIGHT
    const isLords = isLordsHall(run)
    const isHall = scaleAt(grid, hero.x, hero.y) < 1
    const free = peace * (isHall ? NEAR_HALL : 1)
    const closer = isOneScreen && inside.length > 0 ? traps : free
    const [least, most] = isLords ? lords : [Math.min(fight, closer), closer]
    const seen = [...foes, ...(siege?.coming ?? [])].filter((foe) =>
      isFoeInSight(foe, run),
    )
    // What a lord sends out runs along the floor, so that is never lost.
    const hasFloor = isLords && room.height <= STAGE_HEIGHT && seen.length > 0
    const ground = { x: hero.x, y: room.height - NEAR_BORDER.y }
    const all = [hero, ...seen.flatMap(placesOf), ...(hasFloor ? [ground] : [])]
    const wanted = Math.max(
      leastScale,
      clamp(fittingFor(all, NEAR_BORDER.x, NEAR_BORDER.y), least, most),
    )
    if (isNew) hold.begin(wanted)
    const scale = hold.step(wanted, isLords ? HOLDS_FOR_LORDS : HOLDS_STEPS)
    if (seen.length === 0)
      return { ...restAt(run, NEAR_FALL_AHEAD), scale, isFight: false }
    const falls = run.hero.isGrounded ? 0 : Math.max(0, run.hero.vy)
    const soon = Math.min(
      hero.y + falls * NEAR_FALL_AHEAD,
      Math.max(hero.y, groundUnder(grid, hero.x, run.hero.y)),
    )
    // It stays where it is, as long as all of them are seen from there.
    const still = {
      x: clamp(now.x, hero.x - NEAR_LOOSE.x, hero.x + NEAR_LOOSE.x),
      y: clamp(
        now.y,
        soon - (falls > 0 ? 0 : NEAR_LOOSE.y),
        soon + NEAR_LOOSE.y,
      ),
    }
    return {
      ...withAll(still, all, scale, NEAR_BORDER),
      scale,
      isFight: true,
    }
  }

  /** Where the camera would like to be, if there were no walls. */
  const wishOf = (run: Run, { size: room, leastScale: least }: Areas) => {
    const { grid, foes, siege } = run.rooms[run.at]
    const hero = middleOf(run.hero)
    const isOneScreen = room.width <= STAGE_WIDTH && room.height <= STAGE_HEIGHT
    const isLords = isLordsHall(run)
    const isToBeSeenWhole = isOneScreen && run.rooms[run.at].traps.length > 0
    const closer = isLords || isToBeSeenWhole ? 1 : nearer
    if (isOneScreen && closer === 1) {
      return { x: room.width / 2, y: room.height / 2, scale: 1, isFight: false }
    }
    // Between two waves it waits, and it shows where the next will arrive.
    const near = foesAround(run.hero, [...foes, ...(siege?.coming ?? [])])
    const isShut = siege?.state === "shut" && !isWon(run.rooms[run.at])
    if (near.length === 0 && !isShut) {
      const scale = Math.max(least, scaleAt(grid, hero.x, hero.y) * closer)
      return { ...restAt(run), scale, isFight: false }
    }
    const all = [hero, ...near.map(placeOfFoe)]
    const across = all.map(({ x }) => x)
    const down = all.map(({ y }) => y)
    const left = Math.min(...across)
    const right = Math.max(...across)
    const top = Math.min(...down)
    const bottom = Math.max(...down)
    // It goes back farther only if it has to for those who can attack.
    const awake = near.filter((foe) => isInSight(foe, run)).map(middleOf)
    const scale = Math.max(
      least,
      clamp(
        Math.min(
          Math.max(fittingFor(all, FIGHT_BORDER), LEAST_FIGHT_SCALE * closer),
          fittingFor([hero, ...awake], SEEN_BORDER),
        ),
        LEAST_FIGHT_SCALE,
        run.at === run.castle.boss ? 1.04 : closer,
      ),
    )
    const middle = { x: (left + right) / 2, y: (top + bottom) / 2 }
    const wide = STAGE_WIDTH / 2 / scale - FIGHT_BORDER
    const high = STAGE_HEIGHT / 2 / scale - FIGHT_BORDER
    // It stays where it is, as long as all of them are seen from there.
    const slackX = Math.max(0, wide - (right - left) / 2)
    const slackY = Math.max(0, high - (bottom - top) / 2)
    const still = {
      x: clamp(now.x, middle.x - slackX, middle.x + slackX),
      y: clamp(now.y, middle.y - slackY, middle.y + slackY),
    }
    const at = withHero(still, hero, scale, FIGHT_EDGE)
    return { ...withAll(at, [hero, ...awake], scale), scale, isFight: true }
  }

  return {
    step(run: Run) {
      const { hero } = run
      const isNew = shown?.run !== run || shown.at !== run.at
      if (!shown || isNew) {
        const areas = areasOf(run.rooms[run.at].screens)
        shown = { run, at: run.at, areas }
        ahead = hero.facing * AHEAD
        floor = hero.y
        speed = { x: 0, y: 0 }
        now = { ...now, x: hero.x + ahead, y: floor - ABOVE }
      }
      const { areas } = shown
      was = now
      const wanted = hero.facing * AHEAD + hero.vx * AHEAD_BY_SPEED
      ahead += (wanted - ahead) * AHEAD_SPEED
      if (hero.isGrounded || hero.y > floor) floor = hero.y
      floor = Math.min(floor, hero.y + JUMP_ROOM)

      const near = nearOf(run)
      const wish =
        near === 0
          ? wishOf(run, areas)
          : nearWishOf(run, areas, NEAR_VIEWS[near], isNew)
      const edges = near === 0 ? 1 : Math.sqrt(EDGES_FOR / wish.scale)
      const edgeOf = ({ x, y }: Place) =>
        near > 0 && wish.isFight ? NEAR_BORDER : { x: x * edges, y }
      const body = middleOf(hero)
      /** How far the hero will soon be from where it can be seen well. */
      const soon = {
        x: body.x + hero.vx * FALL_AHEAD,
        y: body.y + hero.vy * FALL_AHEAD,
      }
      const unseenFrom = (place: Place, scale: number) =>
        farBetween(place, withHero(place, soon, scale, edgeOf(LEAST_EDGE)))
      const goal = nearestOf(
        areas.at(wish.scale),
        (at) => farBetween(at, wish) + SEEN_WORTH * unseenFrom(at, wish.scale),
        wish,
      )
      const lean = {
        x: clamp((hero.x - goal.x) / (STAGE_WIDTH / 2), -1, 1) * LEAN.x,
        y: clamp((hero.y - goal.y) / (STAGE_HEIGHT / 2), -1, 1) * LEAN.y,
      }
      if (isNew) {
        now = { ...goal, scale: wish.scale, leanX: lean.x, leanY: lean.y }
        was = now
        scaleSpeed = 0
        return
      }

      const toScale = wish.scale - now.scale
      scaleSpeed =
        near === 0
          ? toScale * SCALE_SPEED
          : scaleSpeed +
            toScale * STIFF_SCALE -
            scaleSpeed * 2 * Math.sqrt(STIFF_SCALE)
      const scale = now.scale + scaleSpeed
      const free = areas.at(scale)
      const from = slide(free, now, now)
      // Round a corner it has to finish the one way first.
      const isBlocked =
        free.length > 1 &&
        !isIn(free, { x: goal.x, y: from.y }) &&
        !isIn(free, { x: from.x, y: goal.y })
      const past = (to: number, at: number) =>
        isBlocked ? to + Math.sign(to - at) * PAST_CORNER : to
      const stiff = wish.isFight && near === 0 ? STIFF_IN_FIGHT : STIFF
      const damp = 2 * Math.sqrt(stiff)
      const before = speed
      speed = {
        x: speed.x + (past(goal.x, now.x) - now.x) * stiff - speed.x * damp,
        y: speed.y + (past(goal.y, now.y) - now.y) * stiff - speed.y * damp,
      }
      const edge = edgeOf(isBlocked ? CORNER_EDGE : LEAST_EDGE)
      let next = slide(free, from, { x: now.x + speed.x, y: now.y + speed.y })
      for (let i = 0; i < MOST_HURRY; i += 1) {
        const seen = withHero(next, body, scale, edge)
        const isFar = farBetween(next, now) > HURRY * (MOST_HURRY - 1)
        const isBetterThere =
          free.length > 1 && unseenFrom(goal, scale) < unseenFrom(next, scale)
        if (isFar || (farBetween(seen, next) < 0.01 && !isBetterThere)) break
        const to = isBetterThere
          ? goal
          : nearestOf(free, (at) => farBetween(at, seen), seen)
        next = slide(free, next, {
          x: next.x + clamp(to.x - next.x, -HURRY, HURRY),
          y: next.y + clamp(to.y - next.y, -HURRY, HURRY),
        })
      }
      // It brakes in time for where it is going, such as the end of the room.
      const softly = (
        to: number,
        at: number,
        by: number,
        end: number,
        wall: number,
        up: number,
      ) => {
        const faster = Math.abs(by) + up
        const isOnItsWay = !isBlocked && (to - at) * (end - at) > 0
        const stopsAt = (place: number, slows: number) =>
          Math.sqrt(2 * slows * Math.abs(place - at))
        const most = Math.min(
          faster,
          isOnItsWay ? stopsAt(end, up) : Infinity,
          // No faster than it can still stop from, also if nobody hurries it by then.
          stopsAt(wall, Math.min(up, SPEED_UP + SLOW_DOWN / 2)),
        )
        const way = clamp(to - at, -most, most)
        // It doesn't stop dead either.
        return at + clamp(way, by - up - SLOW_DOWN, by + up + SLOW_DOWN)
      }
      // Round a corner it goes along a wall, and ends at the next one.
      const wall = {
        x: wallFrom(free, from, { x: Math.sign(next.x - now.x), y: 0 }).x,
        y: wallFrom(free, from, { x: 0, y: Math.sign(next.y - now.y) }).y,
      }
      const softBy = (up: number) =>
        slide(free, from, {
          x: softly(next.x, now.x, before.x, goal.x, wall.x, up),
          y: softly(next.y, now.y, before.y, goal.y, wall.y, up),
        })
      // The nearer the hero is to the edge, the harder it may start.
      const soft = softBy(SPEED_UP)
      const missed = farBetween(soft, withHero(soft, body, scale, LAST_EDGE))
      if (missed < LOST)
        next = softBy(Math.min(MOST_SPEED_UP, SPEED_UP + missed * URGE))
      speed = { x: next.x - now.x, y: next.y - now.y }
      now = {
        ...next,
        scale,
        leanX: now.leanX + (lean.x - now.leanX) * LEAN_SPEED,
        leanY: now.leanY + (lean.y - now.leanY) * LEAN_SPEED,
      }
    },
    /** Between the last step and the one before it. */
    at(alpha: number): Camera {
      const between = (key: keyof Camera) =>
        was[key] + (now[key] - was[key]) * alpha
      return {
        x: between("x"),
        y: between("y"),
        scale: between("scale"),
        leanX: between("leanX"),
        leanY: between("leanY"),
      }
    },
  }
}
