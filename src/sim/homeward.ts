import type { Piece } from "./furniture/piece"
import { tell } from "./furniture/piece"
import { atHand } from "./atHand"
import { CELL, ceilingAbove } from "./grid"
import { wantsToTake } from "./hero"
import { type Input, NO_INPUT } from "./input"
import { pick } from "./random"
import type { RoomName } from "./rooms"
import { spotsIn } from "./secrets/places"
import { pieceIn, put } from "./secrets/secret"
import type { Run } from "./state"
import { hallsForWayHome, sideHalls } from "./waysOn"

/*
 * The ways home. At home, somebody still takes in the washing: a basket hangs in one or
 * two halls of each part, on a rope that goes up through the roof. Whoever gets in and
 * stays there for a few rings of its bell is taken in with it, and keeps all that it
 * has. Any hit breaks that off.
 */

/** A way home, by the numbers of its room and of the basket in there. */
type WayHome = Readonly<{ room: number; piece: number }>

/** Somebody is in a basket. */
type Ride = Readonly<{
  piece: number
  /** For how many steps. */
  steps: number
  /** What was held a step ago: only what is pressed anew has one get out. */
  held: Input
}>

export type Homeward = { ways: readonly WayHome[]; ride: Ride | null }

/** For so long one has to stay in it, while it rings so many times. */
export const RIDE_STEPS = 216
export const RINGS = 4
/** The first ring comes soon, as an answer. */
const FIRST_RING = 24
const RINGS_APART = 56
/** How near to its middle one gets in. */
export const BASKET_WITHIN = 84
/** How soon one is in the middle of it. */
const SETTLES = 0.25
/** How it goes up, once it does: slowly at first. */
const LIFT = 0.13
const LIFT_AT_MOST = 9
/** So much is left over the hero under the roof, where the hole is. */
const UNDER_ROOF = 6

/** Where the first heir of all meets one: in the only way on. */
const FIRST_ROOM: RoomName = "guardRoom"
/** How much room it takes, in cells, and what will do if there isn't as much. */
const NEEDS = [
  { aside: 2, over: 9 },
  { aside: 2, over: 6 },
  { aside: 1, over: 5 },
  { aside: 1, over: 4 },
]
/** So far from it nobody waits, or as far as can be: one has to stay in it. */
const QUIET = 5 * CELL
/** Few parts have two halls that are good for one. */
const MOST = 2

export const NO_WAY_HOME: Homeward = { ways: [], ride: null }

const isFirstOfAll = ({ gone, part }: Run) => gone === 0 && part === 0
/** The halls where one can be, the best first. */
const hallsFor = (run: Run): readonly number[] => {
  const { castle } = run
  if (isFirstOfAll(run)) {
    return castle.rooms.flatMap(({ template }, room) =>
      template === FIRST_ROOM ? [room] : [],
    )
  }
  const aside = sideHalls(castle)
  // Rather on the way than nowhere.
  return aside.length > 0 ? aside : hallsForWayHome(castle)
}

/** Hangs one or two into the halls that are off the straight way. */
export const placeHomeward = (run: Run) => {
  // From numbers of their own, so that a run is as it would be without them.
  const keeper = { random: (run.random ^ 0x0ba5ce7) >>> 0 }
  const halls = hallsFor(run)
  const ways: WayHome[] = []
  // Where a room shuts its gates, it is a last resort.
  const isShut = (room: number) => run.rooms[room].siege !== null
  const all = [
    ...halls.filter((room) => !isShut(room)),
    ...halls.filter(isShut),
  ]
  for (const room of all) {
    if (ways.length === MOST) break
    const fromFoes = ({ x, y }: { x: number; y: number }) =>
      Math.min(
        QUIET,
        ...run.rooms[room].foes.map(({ homeX, homeY }) =>
          Math.hypot(homeX - x, homeY - y),
        ),
      )
    const found = NEEDS.map((need) => spotsIn(run, room, need))
    const spots =
      found.find((some) => some.some((one) => fromFoes(one) === QUIET)) ??
      found.findLast(({ length }) => length > 0)
    if (!spots) continue
    // The first one is on the floor, where nobody walks past below it.
    const floor = Math.max(...spots.map(({ y }) => y))
    const good = isFirstOfAll(run)
      ? spots.filter(({ y }) => y === floor)
      : spots
    const most = Math.max(...good.map(fromFoes))
    const quiet = good.filter((place) => fromFoes(place) === most)
    const place = pick(keeper, quiet)
    ways.push({ room, piece: put({ run }, room, "washBasket", place) })
  }
  run.homeward = { ways, ride: null }
}

export const waysHomeOf = ({ homeward }: Run) => homeward.ways

/** The basket in the room where the hero is, if there is one. */
export const wayHomeIn = (run: Run): Piece | undefined => {
  const way = run.homeward.ways.find(({ room }) => room === run.at)
  return way && pieceIn(run, way.room, way.piece)
}

/** How many of the rings were heard, while somebody waits for the last. */
export const ringsOf = ({ homeward: { ride } }: Run): number =>
  ride
    ? Math.min(
        RINGS,
        Math.max(0, Math.floor((ride.steps - FIRST_RING) / RINGS_APART) + 1),
      )
    : 0

/** Has whoever is in a basket fall out of it. Tells whether anybody was. */
export const breakRide = (run: Run, what: "drops" | "lets" = "drops") => {
  const { ride } = run.homeward
  if (!ride) return false
  run.homeward.ride = null
  const basket = wayHomeIn(run)
  if (basket) tell(run, basket, what)
  return true
}

const GETS_OUT = ["left", "right", "jump", "attack", "dash", "spell"] as const

/** What the hero hears of the keys: nothing while it sits still, but for a way out. */
export const heldInBasket = (run: Run, input: Input): Input => {
  const { ride } = run.homeward
  if (!ride) return input
  if (GETS_OUT.some((key) => input[key] && !ride.held[key])) {
    run.hero.held = ride.held
    breakRide(run, "lets")
    return input
  }
  run.homeward.ride = { ...ride, held: input }
  return NO_INPUT
}

const getIn = (run: Run, input: Input) => {
  const { hero } = run
  if (
    !wantsToTake(hero) ||
    run.finds.offer ||
    hero.move !== "free" ||
    hero.thrown
  )
    return
  const { basket } = atHand(run)
  if (!basket) return
  hero.takeWait = 0
  run.homeward.ride = { piece: basket.id, steps: 0, held: input }
  tell(run, basket, "takes")
}

/** The rope has it, and up it goes. */
const lift = (run: Run) => {
  const { hero, endingSteps } = run
  const speed = Math.min(LIFT_AT_MOST, LIFT * endingSteps)
  const { grid } = run.rooms[run.at]
  // Under a slanting one, a shoulder gets there first.
  const half = hero.width / 2 - 1
  const roof = Math.max(
    ...[-half, 0, half].map((aside) =>
      ceilingAbove(grid, hero.x + aside, hero.wasY - hero.height),
    ),
  )
  const highest = Math.min(hero.wasY, roof + hero.height + UNDER_ROOF)
  hero.y = Math.max(highest, hero.wasY - speed)
  hero.x = hero.wasX
  Object.assign(hero, { vx: 0, vy: 0, isGrounded: true })
}

/** Gets the hero in, and rings until it is home. `input` is what is held. */
export const stepHomeward = (run: Run, input: Input) => {
  if (run.ending === "home") lift(run)
  if (run.ending) return
  const { ride } = run.homeward
  if (!ride) {
    getIn(run, input)
    return
  }
  const basket = wayHomeIn(run)
  if (!basket || basket.id !== ride.piece) {
    run.homeward.ride = null
    return
  }
  const { hero } = run
  // Something has carried it off.
  if (
    Math.abs(basket.x - hero.x) > BASKET_WITHIN ||
    Math.abs(basket.y - hero.y) > CELL
  ) {
    breakRide(run)
    return
  }
  hero.x += (basket.x - hero.x) * SETTLES
  hero.vx = 0
  const steps = ride.steps + 1
  run.homeward.ride = { ...ride, steps }
  const ring = (steps - FIRST_RING) / RINGS_APART
  if (Number.isInteger(ring) && ring >= 0 && ring < RINGS) {
    tell(run, basket, "rings")
  }
  if (steps < RIDE_STEPS) return
  run.homeward.ride = null
  run.ending = "home"
  tell(run, basket, "hoists")
}
