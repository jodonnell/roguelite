import { type Direction, overlaps } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { isPlunging } from "@/src/sim/hero"
import { pick } from "@/src/sim/random"
import type { Run } from "@/src/sim/state"
import { opened } from "@/src/sim/revenge/revenge"
import { plungeBox, swingBox } from "@/src/sim/strike"
import {
  aimRush,
  ATTACKS,
  FIRST_STEPS,
  HAT_JUMPS,
  haul,
  isHarmful,
  perchFor,
  partsOf,
  throwBoot,
} from "./bridegoneAttacks"
import {
  antic,
  dragKettles,
  fallFlat,
  FALLS,
  isDown,
  isFallName,
  isSlack,
  isTaut,
  kettleBox,
  ROPE,
} from "./bridegoneFalls"
import {
  flightOf,
  onRoof,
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
  /** The house that he is on now, in cells from the door that the hero came in by. */
  place: number
  /** What he does, a row at a time. He goes through them once, and then chooses. */
  rows: readonly (readonly string[])[]
}>

const HEALTH = 1280
export const PHASES: readonly Phase[] = [
  // He wants to get past the hero, to the door.
  {
    from: 1,
    pace: 1,
    place: 22,
    rows: [["feet"], ["boots"], ["feet", "boots"], ["boots", "feet"]],
  },
  // He comes down on the hero from above, off the washing and off the chimneys.
  {
    from: 0.68,
    pace: 0.95,
    place: 45,
    rows: [
      ["spring"],
      ["feet", "spring"],
      ["boots", "feet"],
      ["spring", "boots"],
    ],
  },
  // There is no more roof: he turns round, and what he dragged along is his weapon.
  {
    from: 0.36,
    pace: 0.9,
    place: 72,
    rows: [["string"], ["feet", "feet"], ["boots", "string"], ["feet"]],
  },
]

const LAST = PHASES.length - 1
const COLUMNS = 96
/** He stands on the near house, and looks at the moon, until somebody comes. */
const WAITS_AT = 14.5
export const WAKE_STEPS = 78
const SKIPS_AFTER = 130
const SKIPS_FROM = 20
const CRACK_STEPS = 34
/** Out of breath, he pants for so long once the hero is there. */
const PANT_STEPS = 84
/** If nobody comes, he goes on after so long. */
const ALONE_STEPS = 80
const THERE = 3.4 * CELL
/** He begins from so far away, and comes nearer if it is more than that. */
const LIKES = 4.6 * CELL
const TOO_FAR = 8 * CELL
/** He leads back whoever has got so far away from his house. */
const STRAYS = 9 * CELL
/** He keeps so far from the walls. */
const EDGE = 2.5 * CELL
const SPEED = 13
/** To the next house he carries the kettles so far. Then they slip out from under his arm. */
const SLIPS_AFTER = 40
/** So soon after he sets out the string is tight. */
const SNAPS_AT = 8
/** They slow him down, so whoever goes after him gets at them. He waits for who is far behind. */
const LONG_PACE = 0.95
const LAGS = 7 * CELL
const LAGS_PACE = 0.7
/** At that time he throws one back so often, and for the first time so soon. */
const LONG_EVERY = 60
const BACK_FROM = 20
/** Whoever has stayed so near for so long is bowed to. */
const AT_HIS_FEET = 3.4 * CELL
const KNEES = 100
const STAYS_FOR = 40
/** So long he takes to stand up straight for the next bow, if the last one has hit. */
const STRAIGHTENS = 16
/** A blow does him much more as he lies there. */
const DOWN_SOFT = 1.6
const TIED_SOFT = 2

/** Above him nobody is at his feet: his hat goes by under who is up there. */
const isNear = (foe: Foe, { hero }: Run) =>
  Math.abs(foe.x - hero.x) < AT_HIS_FEET && hero.y > foe.y - KNEES

const speedOf = (foe: Foe, { stats, hero }: Run) => {
  if (!flightOf(foe).isLong) return SPEED
  const isLagging = Math.abs(foe.x - hero.x) > LAGS
  return stats.speed * (isLagging ? LAGS_PACE : LONG_PACE)
}
const phaseOf = ({ cracks }: Foe) => PHASES[cracks]

const runOff = (foe: Foe, run: Run, goal: Stop, isLong = false) => {
  foe.attack = "bolt"
  setMood(foe, "idle")
  setFlight(foe, { goal, isLong })
  antic(foe, run, "bolts")
}

const placeOf = (foe: Foe) => {
  const { place } = phaseOf(foe)
  return (flightOf(foe).way > 0 ? place : COLUMNS - place) * CELL
}

/**
 * To where he begins from: a few cells from the hero, on his own side if there is room, or
 * else where they both come back to his house.
 */
const besideHero = (foe: Foe, run: Run): Stop => {
  const { grid } = run.rooms[run.at]
  const { x } = run.hero
  const home = placeOf(foe)
  const isOff = Math.abs(x - home) > STRAYS
  const side = (isOff ? home : foe.x) < x ? -1 : 1
  const at = x + side * LIKES
  const isRoom = at > EDGE && at < grid[0].length * CELL - EDGE
  return { ...onRoof(grid, isRoom ? at : x - side * LIKES), on: null }
}

/** To the next house in one go, with his kettles right behind him. */
const runFar = (foe: Foe, run: Run) => {
  const there = onRoof(run.rooms[run.at].grid, placeOf(foe))
  runOff(foe, run, { ...there, on: null }, true)
  setFlight(foe, { isHugged: true })
}

const pant = (foe: Foe, run: Run) => {
  const { isHugged } = flightOf(foe)
  foe.attack = "pant"
  setMood(foe, "rest")
  setFlight(foe, { goal: null, isLong: false, row: [], breath: 0 })
  // He keeps them under his arm for two rows after he fell over them.
  if (isHugged && !foe.wary) {
    antic(foe, run, "slips")
    setFlight(foe, { isHugged: false })
  }
  foe.wary = ""
}

/** What he does instead of something that he can't do here, or did twice just now. */
const INSTEAD = { spring: "feet", feet: "boots", boots: "feet", string: "feet" }
const isTooMuch = (foe: Foe, attack: string) =>
  foe.solo === attack && flightOf(foe).again >= 2
const whatOf = (foe: Foe, run: Run, wanted: string): string => {
  const isNowhere = wanted === "spring" && !perchFor(foe, run)
  const can = isNowhere ? INSTEAD.spring : wanted
  return isTooMuch(foe, can) ? INSTEAD[can as keyof typeof INSTEAD] : can
}

const chooseRow = (foe: Foe, run: Run) => {
  const { rows } = phaseOf(foe)
  // He begins with another thing than the one that he has just done.
  const others = rows.filter(([first]) => first !== foe.solo)
  const next = rows[foe.turns] ?? pick(run, others)
  const row = foe.turns === 0 ? opened(foe, run, next) : next
  foe.turns += 1
  setFlight(foe, { row })
}

const windUp = (foe: Foe, run: Run, attack: string) => {
  const { again } = flightOf(foe)
  setFlight(foe, { again: foe.solo === attack ? again + 1 : 1, goal: null })
  foe.attack = attack
  foe.solo = attack
  setMood(foe, "windup")
  // Later he has no time to be startled first. All that comes after that is as long.
  const { windupSteps } = ATTACKS[attack]
  foe.moodSteps = Math.round(windupSteps * (1 - phaseOf(foe).pace))
  turnToHero(foe, run)
  if (attack === "string") setFlight(foe, { isHugged: false })
  if (attack === "feet") aimRush(foe, run)
}

/** The next thing of his row. Up to a line or a chimney he has to get first. */
const goOn = (foe: Foe, run: Run) => {
  const [wanted, ...row] = flightOf(foe).row
  const attack = whatOf(foe, run, wanted)
  const perch = attack === "spring" ? perchFor(foe, run) : null
  if (perch) {
    runOff(foe, run, perch)
    return
  }
  setFlight(foe, { row })
  windUp(foe, run, attack)
}

/** He has got to where he was running. */
const arrive = (foe: Foe, run: Run) => {
  const { on, row } = flightOf(foe)
  setFlight(foe, { isLong: false })
  if (on !== null) {
    setFlight(foe, { row: row.slice(1) })
    windUp(foe, run, "spring")
  } else if (Math.abs(foe.x - run.hero.x) > TOO_FAR) {
    runOff(foe, run, besideHero(foe, run))
  } else {
    // A fall keeps him from nothing that he had in mind.
    if (row.length === 0) chooseRow(foe, run)
    goOn(foe, run)
  }
}

const isAtHisFeet = (foe: Foe, run: Run) =>
  isNear(foe, run) && flightOf(foe).close > STAYS_FOR

/** He is himself again. He bows to whoever stayed there, and gets away from all others. */
const collect = (foe: Foe, run: Run) => {
  if (isAtHisFeet(foe, run) && foe.solo !== "bow") windUp(foe, run, "bow")
  else runOff(foe, run, besideHero(foe, run))
}

const wake = (foe: Foe, run: Run) => {
  foe.safeSteps = 2
  stay(foe)
  const came = foe.aimX
  const isSeen = Math.abs(run.hero.x - came) > SKIPS_AFTER
  if (isSeen && foe.moodSteps > SKIPS_FROM) foe.moodSteps = WAKE_STEPS
  if (foe.moodSteps < WAKE_STEPS) return
  antic(foe, run, "wakes")
  runOff(foe, run, besideHero(foe, run))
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
    isLong: false,
    row: [],
    again: 0,
    kettles,
    wasKettles: kettles,
    falls: 0,
    rope: ROPE,
    close: 0,
    had: 0,
    hasHit: false,
    rush: 0,
    breath: 0,
  }
  if (foe.mood === "idle") foe.attack = "wake"
}

const crack = (foe: Foe, run: Run) => {
  foe.cracks += 1
  foe.turns = 0
  foe.attack = "crack"
  setMood(foe, "idle")
  setFlight(foe, { goal: null, row: [] })
  // Either end of the roofs will do for the last, and he takes the nearer one.
  const middle = (COLUMNS * CELL) / 2
  if (foe.cracks === LAST) setFlight(foe, { way: foe.x < middle ? -1 : 1 })
  run.events.push({ type: "crack", x: foe.x, y: foe.y - foe.height / 2 })
  antic(foe, run, foe.cracks === LAST ? "cornered" : "cracks")
}

/** Whether something keeps him from cracking just now. */
const isBusy = (foe: Foe) => {
  const { leap, isLong } = flightOf(foe)
  const isAtIt = foe.mood === "strike" || foe.mood === "windup"
  return isAtIt || leap !== null || isLong || isDown(foe)
}

const attack = (foe: Foe, run: Run) => {
  const { windupSteps, strike, restSteps } = ATTACKS[foe.attack]
  if (foe.mood !== "windup" && run.hero.health < flightOf(foe).had)
    setFlight(foe, { hasHit: true })
  setFlight(foe, { had: run.hero.health })
  if (foe.mood === "strike") {
    // Whoever he runs over doesn't get his kettles: he snatches them up as he goes by.
    const isHit = foe.attack === "feet" && run.hero.move === "hurt"
    if (isHit && !flightOf(foe).isHugged) {
      antic(foe, run, "hugs")
      setFlight(foe, { isHugged: true })
    }
    if (strike(foe, run)) setMood(foe, "rest")
    return
  }
  if (stepLeap(foe)) return
  stay(foe)
  if (foe.mood === "windup") {
    if (foe.moodSteps === windupSteps - HAT_JUMPS) antic(foe, run, "ready")
    if (foe.attack === "string") haul(foe, run)
    if (foe.moodSteps >= windupSteps) {
      setFlight(foe, { hasHit: false })
      setMood(foe, "strike")
    }
  }
  // Whoever he has hit, and who stays there all the same, he bows to at once.
  else if (flightOf(foe).hasHit && isAtHisFeet(foe, run)) {
    if (foe.moodSteps >= STRAIGHTENS) windUp(foe, run, "bow")
  } else if (foe.moodSteps < restSteps) return
  else if (flightOf(foe).row.length > 0) goOn(foe, run)
  else pant(foe, run)
}

const catchBreath = (foe: Foe, run: Run) => {
  stay(foe)
  turnToHero(foe, run)
  const { breath } = flightOf(foe)
  // His breath comes back once somebody is there: he waits for who is slow.
  const isThere = breath > 0 || Math.abs(foe.x - run.hero.x) < THERE
  if (isThere) setFlight(foe, { breath: breath + 1 })
  const isOver = breath >= PANT_STEPS * phaseOf(foe).pace
  if (isOver || (!isThere && foe.moodSteps >= ALONE_STEPS)) collect(foe, run)
}

const lieThere = (foe: Foe, run: Run) => {
  if (stepLeap(foe)) {
    foe.moodSteps = 0
    return
  }
  stay(foe)
  const how = foe.attack
  if (foe.moodSteps < (isFallName(how) ? FALLS[how] : 0)) return
  if (flightOf(foe).isLong) runFar(foe, run)
  else collect(foe, run)
  if (how !== "tripped") return
  // Once bitten, he takes them under his arm.
  foe.wary = "kettles"
  antic(foe, run, "hugs")
  setFlight(foe, { isHugged: true })
}

/** On his way to another house he throws boots over his shoulder, and drops his kettles. */
const runAway = (foe: Foe, run: Run) => {
  const { goal, isLong, isHugged } = flightOf(foe)
  if (isLong) {
    const far = Math.abs(foe.x - run.hero.x)
    const isSeen = far > THERE && far < TOO_FAR
    if (isSeen && foe.moodSteps % LONG_EVERY === BACK_FROM)
      throwBoot(foe, run, 1)
    if (isHugged && !foe.wary && foe.moodSteps >= SLIPS_AFTER) {
      setFlight(foe, { isHugged: false })
      antic(foe, run, "slips")
    }
  }
  if (!goal || runTo(foe, run, goal, speedOf(foe, run))) arrive(foe, run)
}

const act = (foe: Foe, run: Run) => {
  if (!foe.flight) takePlace(foe, run)
  if (foe.attack === "wake") {
    wake(foe, run)
    return
  }
  const { close, on } = flightOf(foe)
  setFlight(foe, {
    close: isNear(foe, run) ? close + 1 : Math.max(0, close - 2),
  })
  const next = PHASES.at(foe.cracks + 1)
  const isToCrack = !!next && foe.health <= next.from * HEALTH
  if (isSlack(run, on)) fallFlat(foe, run, "dropped")
  else if (isToCrack && !isBusy(foe)) crack(foe, run)
  if (isDown(foe)) lieThere(foe, run)
  else if (foe.attack === "crack") {
    stay(foe)
    if (foe.moodSteps >= CRACK_STEPS) runFar(foe, run)
  } else if (foe.attack === "bolt") runAway(foe, run)
  else if (foe.attack in ATTACKS && foe.mood !== "idle") attack(foe, run)
  else if (foe.attack === "pant" && foe.mood === "rest") catchBreath(foe, run)
  // Something else has stopped him.
  else if (!stepLeap(foe)) pant(foe, run)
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
  return isDown(foe) ? DOWN_SOFT : 1
}

/** What a blow does to him besides: only his own things fell him, and never many blows. */
const feels = (foe: Foe, run: Run, { kind, look }: Felt) => {
  if (!foe.flight || isDown(foe) || foe.attack === "wake") return
  const isHard =
    kind === "swing" ||
    kind === "plunge" ||
    kind === "throw" ||
    kind === "knack"
  const isWhirled =
    foe.attack === "string" &&
    foe.mood === "strike" &&
    foe.moodSteps >= FIRST_STEPS
  if (look === "slipper") fallFlat(foe, run, "booted")
  else if (isHard && isWhirled && hasMetKettles(foe, run))
    fallFlat(foe, run, "tied")
  else if (isHard && isTaut(foe) && hasMetKettles(foe, run))
    fallFlat(foe, run, "tripped")
}

/**
 * A boss: a bridegroom who climbed out of a window on his wedding day, and has run over
 * the roofs ever since. The kettles that were tied to him for luck still come after him.
 * The way out is behind the hero, so he runs at them, and past: whoever jumps over him and
 * strikes the kettles that follow has him fall flat on his face. To whoever stays at his
 * feet he bows, and his hat and his tails sweep the roof, again and again. Twice he runs on to the
 * next house. After the last there is no more roof, and he whirls the kettles about him.
 */
export const bridegone: FoeKind = {
  name: "Bridegone",
  mark: "E",
  width: 78,
  height: 244,
  health: HEALTH,
  weight: 100,
  touch: 26,
  gold: 240,
  isBoss: true,
  flies: true,
  parts: partsOf,
  isHarmless: (foe) => !isHarmful(foe),
  isBodyHarmless: () => true,
  softness,
  opening({ attack, moodSteps }) {
    if (!isFallName(attack)) return null
    // In the air he can't get up yet.
    const steps = FALLS[attack]
    return opensFor(steps - moodSteps, steps)
  },
  feels,
  act(foe, run) {
    act(foe, run)
    const { grid } = run.rooms[run.at]
    const isWhirling = foe.attack === "string" && foe.mood === "strike"
    if (!isWhirling) {
      dragKettles(foe, (x) => roofAt(grid, x) ?? Infinity)
      // The string twangs as he runs: now his kettles can be had.
      const isRush = foe.attack === "feet" && foe.mood === "strike"
      if (isRush && foe.moodSteps === SNAPS_AT && isTaut(foe))
        antic(foe, run, "snaps")
    }
  },
}
