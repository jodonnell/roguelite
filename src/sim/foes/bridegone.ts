import { type Direction, overlaps } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { isPlunging } from "@/src/sim/hero"
import { draw, pick } from "@/src/sim/random"
import type { Run } from "@/src/sim/state"
import { opened } from "@/src/sim/revenge/revenge"
import { plungeBox, swingBox } from "@/src/sim/strike"
import {
  aimRush,
  ATTACKS,
  FIRST_STEPS,
  isHarmful,
  isRushing,
  partsOf,
  throwBoot,
} from "./bridegoneAttacks"
import {
  antic,
  dragKettles,
  fallFlat,
  FALLS,
  type FallName,
  isDown,
  isFallName,
  isSlack,
  isTaut,
  kettleBox,
  ROPE,
  SLACK,
} from "./bridegoneFalls"
import {
  flightOf,
  goTo,
  onRoof,
  piecesOf,
  POT_TOP,
  roofAt,
  runTo,
  setFlight,
  stay,
  stepLeap,
  type Stop,
} from "./bridegoneWays"
import { opensFor } from "./opening"
import { type Felt, type Foe, type FoeKind, setMood, turnToHero } from "./foe"

/** How he is after each time that he has cracked. */
type Phase = Readonly<{
  /** With so much of his health left, this begins. */
  from: number
  /** His wind-ups, and how long he pants, are this much of what they are at first. */
  pace: number
  /** Between which cells he runs, counted from the door that the hero came in by. */
  place: readonly [number, number]
  /** What he runs to there, besides a place on the roof. */
  climbs: "flue" | "washLine" | null
  /** What he does where he gets to: these first, one after the other, and then any. */
  fresh: readonly string[]
  attacks: readonly string[]
  fury: number
}>

const HEALTH = 900
export const PHASES: readonly Phase[] = [
  {
    from: 1,
    pace: 0.94,
    place: [3, 31],
    climbs: "flue",
    fresh: ["pant", "boots", "feet"],
    attacks: ["boots", "feet"],
    fury: 1.1,
  },
  {
    from: 0.72,
    pace: 0.8,
    place: [37, 59],
    climbs: "washLine",
    fresh: ["pant", "boots", "boots", "feet"],
    attacks: ["boots", "feet", "boots"],
    fury: 1.2,
  },
  {
    from: 0.44,
    pace: 0.72,
    place: [64, 88],
    climbs: "flue",
    fresh: ["boots", "pots", "boots"],
    attacks: ["pots", "boots", "pots", "feet"],
    fury: 1.3,
  },
  {
    from: 0.25,
    pace: 0.68,
    place: [82, 91],
    climbs: null,
    fresh: ["string", "boots", "string", "feet"],
    attacks: ["string", "boots", "string", "feet"],
    fury: 1.4,
  },
]

/** In this part he climbs into chimneys. */
const HIDES_IN = 2
const LAST = PHASES.length - 1
const COLUMNS = 96
/** He stands on the near house, and looks at the moon, until somebody comes. */
const WAITS_AT = 14.5
export const WAKE_STEPS = 78
const SKIPS_AFTER = 130
const SKIPS_FROM = 20
const CRACK_STEPS = 34
/** He pants for so long once the hero is there, which is time for the slowest blow. */
const PANT_STEPS = 52
/** If nobody comes, he thinks of something else after so long. */
const ALONE_STEPS = 40
const THERE = 3.2 * CELL
/** So much at once has him jump up and run, and so soon at the least. */
const STARTLED = 0.085
const LEAST_PANT = 24
/** He runs so much faster than this hero does, whoever it is, and the kettles slow him. */
const PACE = 1.22
const LEAST_SPEED = 8.4
/** He likes to get so far away from the hero, and never gets farther than he can be seen. */
const LIKES = 6.5 * CELL
const FARTHEST = 11 * CELL
/** He never runs farther at a time, unless he has to change houses. */
const STRETCH = 7 * CELL
/** As he cracks he runs to the next house: for so long, and so much faster than the hero. */
const LONG_STEPS = 150
/** Until then he carries the kettles. Then they slip out from under his arm. */
const SLIPS_AFTER = 66
const LONG_PACE = 1.06
/** Whoever is this far behind has him look back, and go slower. */
const LAGS = 9 * CELL
const LAGS_PACE = 0.85
/** At that time he throws one back so often. */
const LONG_EVERY = 46
/** His own boot has him reel for so long. */
const REEL_STEPS = 24
/** In cells from the hero, as he leads on to another part of the roofs. */
const AHEAD = [10, 6]
/** He goes straight to where he likes it, if that is no farther from the hero. */
const STRAIGHT = 19 * CELL
const TOO_NEAR = 2.5 * CELL
/** What he minds of having to pass the hero, in pixels of his way. */
const PASSING = 90
/** He is in the flue for about as long as it takes to get to where he comes out. */
const HIDES = { least: 54, most: 130, before: 30 }
/** What is thrown at him from afar as he runs does him less. */
const AFAR_YIELDS = 0.64
const NEAR = 5 * CELL
/** Once he has fallen, he keeps the kettles under his arm for so many bolts. */
const HUGS = 3
const BACK_EVERY = 28
const BACK_FROM = 20
/** A blow does him little as long as he is on his feet, and much as he lies there. */
const UP_SOFT = 0.65
const DOWN_SOFT = 1.8
/** At the last gable he is at the end of his strength, and seldom falls. */
const CORNERED_SOFT = 1.1
/** And that is nearly the end of him. */
const TIED_SOFT = 2.2

const speedOf = (foe: Foe, { stats, hero }: Run) => {
  if (!flightOf(foe).isLong) return Math.max(LEAST_SPEED, stats.speed * PACE)
  const isLagging = Math.abs(foe.x - hero.x) > LAGS
  return stats.speed * (isLagging ? LAGS_PACE : LONG_PACE)
}
const phaseOf = ({ cracks }: Foe) => PHASES[cracks]

/** Where a cell is, counted from the door that the hero came in by. */
const xOf = (way: Direction, cell: number) =>
  (way > 0 ? cell : COLUMNS - cell) * CELL
const isIn = (foe: Foe, { x }: Readonly<{ x: number }>) => {
  const { way } = flightOf(foe)
  const [from, to] = phaseOf(foe).place
  const cell = way > 0 ? x / CELL : COLUMNS - x / CELL
  return cell >= from && cell <= to
}

/** All places where he may stop now. */
const stopsFor = (foe: Foe, run: Run): Stop[] => {
  const { grid } = run.rooms[run.at]
  const { way } = flightOf(foe)
  const { place, climbs } = phaseOf(foe)
  const roofs: Stop[] = []
  for (let cell = place[0] + 0.5; cell < place[1]; cell += 3) {
    const x = xOf(way, cell)
    const y = roofAt(grid, x)
    if (y !== null) roofs.push({ x, y, on: null })
  }
  const pots = piecesOf(run, "flue").map(({ homeX, homeY, id }): Stop => ({
    x: homeX,
    y: homeY - POT_TOP,
    on: id,
  }))
  const lines = piecesOf(run, "washLine")
    .filter(({ state }) => state !== "slack")
    .flatMap(({ homeX, homeY, id }) =>
      [-2, 0, 2].map((aside): Stop => ({
        x: homeX + aside * CELL,
        y: homeY,
        on: id,
      })),
    )
  // On the washing he stays there, as long as it holds.
  const { isHugged } = flightOf(foe)
  if (climbs === "washLine" && lines.length > 0 && !isHugged) return lines
  // He keeps to the roof at first, where his kettles are seen and he has room to run.
  const isFirst = foe.cracks === 0 && foe.turns === 0
  const high =
    climbs === "flue" && !isFirst ? pots.filter((pot) => isIn(foe, pot)) : []
  return [...roofs, ...high]
}

/** If all of them are so far from the hero, he only goes ahead that way, and waits. */
const inSight = (
  foe: Foe,
  run: Run,
  stops: readonly Stop[],
  within: number,
) => {
  const { x } = run.hero
  if (stops.some((stop) => Math.abs(stop.x - x) < within)) return stops
  const { grid } = run.rooms[run.at]
  const middle = (grid[0].length * CELL) / 2
  const side = Math.sign((stops[0]?.x ?? middle) - x) || 1
  const [far, near] = AHEAD.map((cells): Stop => ({
    ...onRoof(grid, x + side * cells * CELL),
    on: null,
  }))
  return [Math.abs(far.x - foe.x) < 2 * CELL ? near : far]
}

/** Where he runs to: far enough from the hero, and rather not past it. */
const chooseGoal = (
  foe: Foe,
  run: Run,
  climbs: boolean,
  within: number,
): Stop => {
  const { hero } = run
  const costOf = ({ x }: Stop) => {
    const far = Math.abs(x - hero.x)
    const isPast = (x - hero.x) * (foe.x - hero.x) < 0
    const tooFar = Math.max(0, far - FARTHEST) * 6
    const own = Math.abs(x - foe.x) < 3 * CELL ? 900 : 0
    const near = far < TOO_NEAR ? 500 : 0
    const tooLong = Math.max(0, Math.abs(x - foe.x) - STRETCH) * 2
    return (
      Math.abs(far - LIKES) +
      tooFar +
      own +
      near +
      tooLong +
      (isPast ? PASSING : 0) +
      draw(run, 150)
    )
  }
  const all = inSight(foe, run, stopsFor(foe, run), within)
  const up = all.filter(({ on }) => on !== null)
  const some = climbs && up.length > 0 ? up : all
  const [first, ...rest] = some.map((stop) => ({ stop, cost: costOf(stop) }))
  return rest.reduce((a, b) => (b.cost < a.cost ? b : a), first).stop
}

const bolt = (foe: Foe, run: Run, isDiving = false, within = STRAIGHT) => {
  foe.attack = "bolt"
  setMood(foe, "idle")
  // Now and then he looks for something to climb.
  const climbs = isDiving || draw(run, 3) === 0
  const goal = chooseGoal(foe, run, climbs, within)
  setFlight(foe, { goal, isDiving, isLong: false })
  antic(foe, run, "bolts")
}

/** To the next house in one go, with his kettles right behind him. */
const runFar = (foe: Foe, run: Run) => {
  const { way } = flightOf(foe)
  const [from, to] = phaseOf(foe).place
  const cell = way > 0 ? foe.x / CELL : COLUMNS - foe.x / CELL
  const far = (run.stats.speed * LONG_PACE * LONG_STEPS) / CELL
  const x = xOf(way, Math.max(from + 2, Math.min(to - 4, cell + far)))
  const farFrom = (stop: Stop) => Math.abs(stop.x - x)
  const all = stopsFor(foe, run)
  const pots = all.filter(({ on }) => on !== null)
  const isDiving = foe.cracks === HIDES_IN && pots.length > 0
  const some = isDiving ? pots : all
  const ahead: Stop = { ...onRoof(run.rooms[run.at].grid, x), on: null }
  const goal = some.reduce(
    (a, b) => (farFrom(b) < farFrom(a) ? b : a),
    some[0] ?? ahead,
  )
  foe.attack = "bolt"
  setMood(foe, "idle")
  setFlight(foe, { goal, isLong: true, isDiving, isHugged: true, hugs: 1 })
  antic(foe, run, "bolts")
}

/** Down from the chimney where somebody has struck him, and on. */
const hopDown = (foe: Foe, run: Run) => {
  const { grid } = run.rooms[run.at]
  const aside = (foe.x < run.hero.x ? -1 : 1) * 4 * CELL
  bolt(foe, run)
  setFlight(foe, { goal: { ...onRoof(grid, foe.x + aside), on: null } })
  antic(foe, run, "hops")
}

const pant = (foe: Foe) => {
  foe.attack = "pant"
  setMood(foe, "rest")
  setFlight(foe, { had: foe.health, goal: null, rush: 0, isAgain: false })
}

/** Into the chimney that he stands on, and on his way to the one where he'll come out. */
const dive = (foe: Foe, run: Run) => {
  const pots = stopsFor(foe, run).filter(({ on }) => on !== null)
  const near = pots.filter(({ x }) => Math.abs(x - run.hero.x) < FARTHEST)
  const to = pick(run, near.length > 0 ? near : pots)
  antic(foe, run, "dives")
  foe.attack = "pots"
  setMood(foe, "windup")
  const far = Math.abs(to.x - run.hero.x) / run.stats.speed
  const hides = Math.min(HIDES.most, Math.max(HIDES.least, far + HIDES.before))
  setFlight(foe, { on: to.on, goal: to, rush: hides, isDiving: false })
}

const begin = (foe: Foe, run: Run, attack: string) => {
  const { on } = flightOf(foe)
  if (attack === "pots") {
    const isOnPot = piecesOf(run, "flue").some(({ id }) => id === on)
    if (isOnPot) dive(foe, run)
    else bolt(foe, run, true)
    return
  }
  // Up on a chimney he has no room to run, and on his way to another house he only goes on.
  const isOnPot = piecesOf(run, "flue").some(({ id }) => id === on)
  foe.attack =
    attack === "feet" && (isOnPot || !isIn(foe, foe)) ? "boots" : attack
  if (attack === "string") setFlight(foe, { isHugged: false })
  setMood(foe, "windup")
  turnToHero(foe, run)
  if (foe.attack === "feet") aimRush(foe, run)
}

const isFarOff = (foe: Foe, run: Run) =>
  Math.abs(foe.x - run.hero.x) > FARTHEST + CELL

/** What he does where he has got to. */
const arrive = (foe: Foe, run: Run) => {
  const { fresh, attacks } = phaseOf(foe)
  const { isHugged, hugs, isDiving } = flightOf(foe)
  setFlight(foe, { isLong: false })
  if (isDiving) {
    begin(foe, run, "pots")
    return
  }
  if (isHugged && foe.cracks < LAST) {
    setFlight(foe, { isHugged: hugs > 1, hugs: hugs - 1 })
    // With them under his arm he has the boots in his hand.
    if (hugs === HUGS) {
      begin(foe, run, "boots")
      return
    }
  }
  const isCaught = Math.abs(foe.x - run.hero.x) < THERE
  const next =
    (foe.cracks === LAST ? fresh : opened(foe, run, fresh))[foe.turns] ??
    (isCaught ? "feet" : pick(run, attacks))
  foe.turns += 1
  // He only throws at those whom he sees, and waits for the others.
  if (next === "pant" || isFarOff(foe, run)) pant(foe)
  else begin(foe, run, next)
}

const wake = (foe: Foe, run: Run) => {
  foe.safeSteps = 2
  stay(foe)
  const came = foe.aimX
  const isSeen = Math.abs(run.hero.x - came) > SKIPS_AFTER
  if (isSeen && foe.moodSteps > SKIPS_FROM) foe.moodSteps = WAKE_STEPS
  if (foe.moodSteps < WAKE_STEPS) return
  antic(foe, run, "wakes")
  // Who belongs to a family that he remembers has to see at once what he does.
  if (run.revenge) bolt(foe, run)
  else runFar(foe, run)
}

/** He takes his place on the house that the hero comes to first. */
const takePlace = (foe: Foe, run: Run) => {
  const { hero } = run
  const { grid } = run.rooms[run.at]
  const wide = grid[0].length * CELL
  const way: Direction = hero.x < wide / 2 ? 1 : -1
  const at = onRoof(grid, way > 0 ? WAITS_AT * CELL : wide - WAITS_AT * CELL)
  Object.assign(foe, { ...at, wasX: at.x, wasY: at.y, aimX: hero.x })
  foe.facing = way
  const kettles = { x: at.x - way * 90, y: at.y }
  foe.flight = {
    way,
    goal: null,
    leap: null,
    on: null,
    isHugged: false,
    hugs: 0,
    isDiving: false,
    isLong: false,
    isAgain: false,
    kettles,
    wasKettles: kettles,
    falls: 0,
    rope: ROPE,
    isNear: false,
    had: foe.health,
    rush: HIDES.least,
  }
  if (foe.mood === "idle") foe.attack = "wake"
}

const crack = (foe: Foe, run: Run) => {
  foe.cracks += 1
  foe.turns = 0
  foe.attack = "crack"
  setMood(foe, "idle")
  // At the last gable he has them in his hand, and needs them.
  const isHugged = foe.cracks === LAST
  setFlight(foe, { goal: null, isHugged })
  run.events.push({ type: "crack", x: foe.x, y: foe.y - foe.height / 2 })
  antic(foe, run, foe.cracks === LAST ? "cornered" : "cracks")
}

/** Whether something keeps him from cracking just now. */
const isBusy = (foe: Foe) => {
  const { leap, isLong } = flightOf(foe)
  return (
    foe.mood === "strike" || foe.attack === "pots" || leap !== null || isLong
  )
}

const pots = (foe: Foe, run: Run) => {
  const { goal, rush } = flightOf(foe)
  // Nobody sees him on his way.
  foe.safeSteps = Math.max(foe.safeSteps, 2)
  goTo(foe, goal ?? foe)
  if (foe.moodSteps < rush) return
  foe.safeSteps = 0
  antic(foe, run, "pops")
  turnToHero(foe, run)
  setMood(foe, "strike")
}

const attack = (foe: Foe, run: Run) => {
  const { windupSteps, strike, restSteps } = ATTACKS[foe.attack]
  const { pace } = phaseOf(foe)
  if (foe.mood === "windup") {
    if (foe.attack === "pots") {
      pots(foe, run)
      return
    }
    stay(foe)
    if (foe.moodSteps >= windupSteps * pace) setMood(foe, "strike")
  } else if (foe.mood === "strike") {
    if (!strike(foe, run)) return
    setMood(foe, "rest")
    setFlight(foe, { had: foe.health })
  } else if (!stepLeap(foe)) {
    stay(foe)
    const isPot = foe.attack === "pots"
    if (foe.attack === "boots" && foe.moodSteps === 1 && isToGoOn(foe, run)) {
      // He comes after them, while they are in the air.
      begin(foe, run, "feet")
      setFlight(foe, { isAgain: true })
      return
    }
    if (
      foe.moodSteps < restSteps * (isPot ? 1 : pace) &&
      !(isPot && isStartled(foe))
    )
      return
    // He hangs in there until he has his breath back.
    if (isPot) bolt(foe, run)
    else if (isToGoOn(foe, run)) {
      // He thinks better of it, and then better of that.
      begin(foe, run, "feet")
      setFlight(foe, { isAgain: true })
    } else pant(foe)
  }
}

/** From his second part on, he may run back at who comes after him, or turn round again. */
const isToGoOn = (foe: Foe, run: Run) =>
  foe.cracks > 0 &&
  foe.attack !== "string" &&
  flightOf(foe).on === null &&
  isIn(foe, foe) &&
  !flightOf(foe).isAgain &&
  draw(run, 5) > 0

/** So much more he takes before he jumps up. */
const startlesIn = (foe: Foe) =>
  STARTLED * HEALTH - (flightOf(foe).had - foe.health)
const isStartled = (foe: Foe) =>
  foe.moodSteps >= LEAST_PANT && startlesIn(foe) <= 0

const catchBreath = (foe: Foe, run: Run) => {
  stay(foe)
  turnToHero(foe, run)
  if (isStartled(foe)) {
    // Whoever is near him sends him running, whatever he had in mind.
    bolt(foe, run)
    return
  }
  // His breath comes back once somebody is there: he waits for who is slow.
  const { rush: there } = flightOf(foe)
  const isThere = there > 0 || Math.abs(foe.x - run.hero.x) < THERE
  if (isThere) {
    setFlight(foe, { rush: there + 1 })
    if (there >= PANT_STEPS * phaseOf(foe).pace) bolt(foe, run)
  } else if (foe.moodSteps < ALONE_STEPS) return
  else if (isFarOff(foe, run)) {
    // Nobody runs from somebody who isn't there: he comes back to look.
    bolt(foe, run, false, FARTHEST)
  } else {
    begin(foe, run, pick(run, phaseOf(foe).attacks))
  }
}

const lieThere = (foe: Foe, run: Run) => {
  if (stepLeap(foe)) {
    foe.moodSteps = 0
    return
  }
  stay(foe)
  const steps = isFallName(foe.attack) ? FALLS[foe.attack] : 0
  if (foe.moodSteps < steps) return
  // Once bitten, he takes them under his arm. Where there are chimneys, he hides.
  antic(foe, run, "hugs")
  bolt(foe, run, foe.cracks === HIDES_IN)
  setFlight(foe, { isHugged: true, hugs: HUGS })
}

/** From his second part on, he throws a boot over his shoulder now and then. */
const throwBack = (foe: Foe, run: Run) => {
  const far = Math.abs(foe.x - run.hero.x)
  const isSeen = far > THERE && far < FARTHEST
  const every = flightOf(foe).isLong ? LONG_EVERY : BACK_EVERY
  if (foe.cracks === 0 || foe.moodSteps % every !== BACK_FROM) return
  if (isSeen) throwBoot(foe, run, 1)
}

const act = (foe: Foe, run: Run) => {
  if (!foe.flight) takePlace(foe, run)
  setFlight(foe, { isNear: Math.abs(foe.x - run.hero.x) < NEAR })
  if (foe.attack === "wake") {
    wake(foe, run)
    return
  }
  const next = PHASES.at(foe.cracks + 1)
  const isToCrack = !!next && foe.health <= next.from * HEALTH
  if (isToCrack && !isBusy(foe) && !isDown(foe)) crack(foe, run)
  if (isSlack(run, flightOf(foe).on)) {
    if (canFall(foe, "dropped")) fallFlat(foe, run, "dropped")
    else hopDown(foe, run)
  }
  if (isDown(foe)) lieThere(foe, run)
  else if (foe.attack === "crack") {
    if (!stepLeap(foe)) stay(foe)
    if (foe.moodSteps >= CRACK_STEPS) {
      if (foe.cracks === LAST) bolt(foe, run)
      else runFar(foe, run)
    }
  } else if (foe.attack === "reels") {
    if (!stepLeap(foe)) stay(foe)
    if (foe.moodSteps >= REEL_STEPS) bolt(foe, run)
  } else if (foe.attack === "bolt") {
    const { goal, isLong, isHugged } = flightOf(foe)
    throwBack(foe, run)
    if (isLong && isHugged && foe.moodSteps >= SLIPS_AFTER) {
      setFlight(foe, { isHugged: false })
      antic(foe, run, "slips")
    }
    if (!goal || runTo(foe, run, goal, speedOf(foe, run))) arrive(foe, run)
  } else if (foe.attack in ATTACKS && foe.mood !== "idle") attack(foe, run)
  else if (foe.attack === "pant" && foe.mood === "rest") catchBreath(foe, run)
  // Something else has stopped him.
  else if (!stepLeap(foe)) pant(foe)
}

/** Whether what has hit him has met his kettles. */
const hasMetKettles = (foe: Foe, run: Run): boolean => {
  const { hero, stats } = run
  const kettles = kettleBox(flightOf(foe).kettles)
  const blow = isPlunging(hero) ? plungeBox(hero) : swingBox(hero, stats)
  if (blow) return overlaps(blow, kettles)
  // What else hits them is as near to them as this.
  const { x, y } = flightOf(foe).kettles
  return Math.hypot(hero.x - x, hero.y - y) < 2.5 * CELL
}

const softness = (foe: Foe): number => {
  if (foe.attack === "tied") return TIED_SOFT
  if (isDown(foe)) return DOWN_SOFT
  return foe.cracks === LAST ? CORNERED_SOFT : UP_SOFT
}

/** With the kettles under his arm nothing does, and at the last gable only his string. */
const canFall = (foe: Foe, how: FallName): boolean =>
  how === "tied" || (!flightOf(foe).isHugged && foe.cracks < LAST)

/** One of his own boots was not enough to fell him. */
const reel = (foe: Foe, run: Run) => {
  antic(foe, run, "reels")
  foe.attack = "reels"
  setMood(foe, "rest")
  setFlight(foe, { had: foe.health, goal: null, isLong: false })
}

/** What a blow does to him besides: most of it ends with him flat on his face. */
const feels = (foe: Foe, run: Run, { kind, look }: Felt) => {
  if (!foe.flight || isDown(foe) || foe.attack === "wake") return
  const fall = (how: FallName) => {
    if (canFall(foe, how)) fallFlat(foe, run, how)
  }
  if (look === "slipper") {
    fall("booted")
    return
  }
  if (look === "boot" && !isBusy(foe) && canFall(foe, "booted")) {
    reel(foe, run)
    return
  }
  const isHard =
    kind === "swing" ||
    kind === "plunge" ||
    kind === "throw" ||
    kind === "knack"
  if (!isHard || foe.attack === "pots") return
  const isWhirling = foe.attack === "string" && foe.mood === "strike"
  const isOnPot = piecesOf(run, "flue").some(({ id }) => id === foe.flight?.on)
  if (isWhirling) {
    const isOver = foe.moodSteps >= FIRST_STEPS
    if (isOver && hasMetKettles(foe, run)) fall("tied")
  } else if (isTaut(foe) && hasMetKettles(foe, run)) fall("tripped")
  else if (isOnPot && foe.mood !== "strike") hopDown(foe, run)
}

/**
 * A boss: a bridegroom who climbed out of a window on his wedding day, and has run over
 * the roofs ever since. The kettles that were tied to him for luck still come after him.
 * He is off as soon as somebody comes, and whoever pounces on the kettles as he runs has
 * him fall flat on his face. At the last gable he has to turn round.
 */
export const bridegone: FoeKind = {
  name: "Bridegone",
  mark: "E",
  width: 66,
  height: 196,
  health: HEALTH,
  fury: ({ cracks }) => PHASES[cracks].fury,
  weight: 100,
  touch: 42,
  gold: 240,
  isBoss: true,
  flies: true,
  parts: partsOf,
  isHarmless: (foe) => !isHarmful(foe),
  isBodyHarmless: (foe) => !isRushing(foe),
  softness,
  yields: (foe) =>
    isDown(foe) || foe.mood === "rest" || foe.flight?.isNear ? 1 : AFAR_YIELDS,
  // At the last gable he seldom falls, and is open whenever he stops for breath.
  opening(foe) {
    const { attack, moodSteps } = foe
    if (isFallName(attack)) {
      // In the air he can't get up yet.
      const steps = FALLS[attack]
      return opensFor(steps - moodSteps, steps)
    }
    if (foe.cracks < LAST || foe.mood !== "rest") return null
    const pants = PANT_STEPS * phaseOf(foe).pace
    if (attack === "pant")
      return opensFor(pants - flightOf(foe).rush, pants, startlesIn(foe))
    // After his boots he mostly comes running at once.
    if (attack !== "string") return null
    const steps = ATTACKS.string.restSteps * phaseOf(foe).pace + pants
    return opensFor(steps - moodSteps, steps)
  },
  feels,
  act(foe, run) {
    act(foe, run)
    const { grid } = run.rooms[run.at]
    const isWhirling = foe.attack === "string" && foe.mood === "strike"
    if (!isWhirling) {
      dragKettles(foe, (x) => roofAt(grid, x) ?? Infinity)
      const isTight = foe.attack === "bolt" && foe.moodSteps === SLACK
      if (isTight && !flightOf(foe).isHugged) antic(foe, run, "snaps")
    }
  },
}
