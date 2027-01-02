import { CELL } from "@/src/sim/grid"
import { draw, pick } from "@/src/sim/random"
import { opened } from "@/src/sim/revenge/revenge"
import type { Run } from "@/src/sim/state"
import {
  antic,
  ATTACKS,
  slop,
  isAirborne,
  isFlicking,
  partsOf,
} from "./butlerflyAttacks"
import {
  isDish,
  isFull,
  isLaid,
  isOnTable,
  loadOf,
  MOST,
  setTray,
  tableIn,
  towerOf,
  trayOf,
  wayOutOfCorner,
} from "./butlerflyTray"
import { opensFor } from "./opening"
import { type Felt, type Foe, type FoeKind, setMood, turnToHero } from "./foe"

/** How he is after each time that he has cracked. */
type Phase = Readonly<{
  /** With so much of his health left, this begins. */
  from: number
  /** His wind-ups and rests are this much of what they are at first. */
  pace: number
  /** He only straightens his cuffs for so long between two courses. */
  gap: number
  /** What he does first, one after the other, and what he chooses from then on. */
  fresh: readonly string[]
  attacks: readonly string[]
  fury: number
}>

const HEALTH = 1750
export const PHASES: readonly Phase[] = [
  {
    from: 1,
    pace: 1,
    gap: 24,
    fresh: ["china", "cloche", "china"],
    attacks: ["china", "cloche", "china"],
    fury: 1,
  },
  {
    from: 0.68,
    pace: 0.86,
    gap: 17,
    fresh: ["above", "china", "cloth"],
    attacks: ["china", "above", "cloche", "cloth"],
    fury: 1.1,
  },
  {
    from: 0.34,
    pace: 0.76,
    gap: 13,
    fresh: ["pudding", "china", "above", "pudding"],
    attacks: ["pudding", "china", "above", "cloche", "cloth"],
    fury: 1.2,
  },
]

export const WAKE_STEPS = 70
const CRACK_STEPS = 46
/** He likes to stand as far from a guest as is proper. */
const NEAREST = 5 * CELL
const FARTHEST = 7.5 * CELL
const WALKS = 4.8
const HURRIES = 11
/** Whoever is so near gets the napkin, sooner or later. */
const CLOSE = 3.1 * CELL
/** He puts one dish away, if nobody has sent another back for so long. */
const KEEPS = 700
/** So long he runs about under his tower, and so fast. */
const TOTTERS = 150
const TOTTER_SPEED = 6.5
/** And then it leans the other way. */
const LEANS = 50
/** So often something slops over, to both sides. */
const SLOPS_EVERY = 46
/** So long he lies there, and at least so long if he is hit hard. */
const DOWN_STEPS = 140
const LEAST_DOWN = 60
const MOST_AT_ONCE = 0.13
/** What a tower takes from him, for each plate that it is high. */
const TOWER_TAKES = 0.012

/** What gets through to him, by how full his hands are. His tray keeps off the rest. */
const YIELDS = [0.2, 0.4, 0.6]
/** At least so much does just after he has served, as he holds his tray down then. */
const HAS_SERVED = 0.65
export const hasServed = ({ attack, mood }: Foe) =>
  mood === "rest" && attack in ATTACKS
const DOWN_SOFT = 1.15

const phaseOf = ({ cracks }: Foe) => PHASES[cracks]
const isDown = ({ attack }: Foe) => attack === "down"
/** He has walked up, and may begin. */
const isWaiting = (foe: Foe) => foe.attack === "" || foe.mood === "idle"

/** Whoever stands higher than this is over him, and not before him. */
const HEAD_HIGH = 130
/** And he steps back as he fills his hands, if somebody is too near. */
const BACKS_OFF = 3.4
const backOff = (foe: Foe, run: Run) => {
  const isNear = Math.abs(run.hero.x - foe.x) < NEAREST
  const isCornered = wayOutOfCorner(foe, run) !== 0
  foe.vx = isNear && !isCornered ? -foe.facing * BACKS_OFF : 0
}

const begin = (foe: Foe, run: Run, attack: string) => {
  foe.attack = attack
  setMood(foe, "windup")
  turnToHero(foe, run)
  const isUpward = run.hero.y < foe.y - HEAD_HIGH
  setTray(foe, { last: attack, had: foe.health, isUpward })
}

/** He stands there, and sees to his cuffs. */
const wait = (foe: Foe) => {
  foe.attack = ""
  setMood(foe, "idle")
}

/** What one could do with the cloth now: somebody is on it, or something is. */
const isLaidOut = (run: Run): boolean => {
  const { shots, rooms, at } = run
  return !!tableIn(rooms[at].grid) && (isOnTable(run) || shots.some(isLaid))
}

const choose = (foe: Foe, run: Run): string => {
  const { fresh, attacks } = phaseOf(foe)
  const { last } = trayOf(foe)
  const next = opened(foe, run, fresh)[foe.turns]
  foe.turns += 1
  const isNear = Math.abs(run.hero.x - foe.x) < CLOSE
  if (next && !(next === "cloth" && !isLaidOut(run))) return next
  // The table is no place to rest on.
  const isForCloth = attacks.includes("cloth") && last !== "cloth"
  if (isForCloth && isOnTable(run) && draw(run, 5) < 2) return "cloth"
  if (isNear && last !== "napkin" && draw(run, 5) < 3) return "napkin"
  const some = attacks.filter(
    (one) => one !== last && (one !== "cloth" || isLaidOut(run)),
  )
  return pick(run, some)
}

/** He walks to where it is proper to stand, and then brings the next course. */
const attend = (foe: Foe, run: Run) => {
  turnToHero(foe, run)
  const far = Math.abs(run.hero.x - foe.x)
  const way = far < NEAREST ? -1 : far > FARTHEST ? 1 : 0
  const out = wayOutOfCorner(foe, run)
  foe.vx = out === 0 ? way * foe.facing * WALKS : out * HURRIES
  foe.vy = foe.homeY - foe.y
  // Who has just flicked his napkin has served nothing, and makes up for that.
  const gap = trayOf(foe).last === "napkin" ? 2 : phaseOf(foe).gap
  // He may be as late as this, but not in a corner.
  if (foe.moodSteps < gap || (out !== 0 && foe.moodSteps < 30)) return
  const attack = choose(foe, run)
  begin(foe, run, attack)
}

/** The end of the table that is nearer to him. */
const endOfTable = (foe: Foe, run: Run): number => {
  const table = tableIn(run.rooms[run.at].grid)
  if (!table) return foe.x
  const { left, right } = table
  return foe.x - left < right - foe.x ? left - 50 : right + 50
}

/** He has to be at the cloth to pull it, and hurries there as he warns. */
const goToCloth = (foe: Foe, run: Run) => {
  const far = endOfTable(foe, run) - foe.x
  foe.vx = Math.sign(far) * Math.min(HURRIES, Math.abs(far))
  // He takes hold of it only once he is there.
  if (Math.abs(far) > HURRIES) foe.moodSteps = Math.min(foe.moodSteps, 12)
  else if (Math.abs(far) > 0 || foe.moodSteps === 1) antic(foe, run, "grips")
  else {
    const table = tableIn(run.rooms[run.at].grid)
    if (table) foe.facing = foe.x < table.left ? 1 : -1
  }
}

const attack = (foe: Foe, run: Run) => {
  const { windupSteps, strike, restSteps } = ATTACKS[foe.attack]
  const { pace } = phaseOf(foe)
  foe.vx = 0
  foe.vy = 0
  if (foe.mood === "windup") {
    if (foe.attack === "cloth") goToCloth(foe, run)
    if (foe.attack === "china" || foe.attack === "pudding") backOff(foe, run)
    if (foe.moodSteps >= windupSteps * pace) setMood(foe, "strike")
  } else if (foe.mood === "strike") {
    if (strike(foe, run)) setMood(foe, "rest")
  } else {
    foe.vy = foe.homeY - foe.y
    if (foe.moodSteps >= restSteps * pace) wait(foe)
  }
}

/** He runs about under his tower, to where it leans, and that is away from the hero first. */
const totter = (foe: Foe, run: Run) => {
  foe.vy = Math.min(18, foe.homeY - foe.y)
  const way = Math.floor(foe.moodSteps / LEANS) % 2 ? -1 : 1
  foe.vx = way * trayOf(foe).leans * TOTTER_SPEED
  foe.facing = foe.vx < 0 ? -1 : 1
  if (foe.moodSteps % SLOPS_EVERY === SLOPS_EVERY / 2) slop(foe, run)
  if (foe.moodSteps >= TOTTERS) begin(foe, run, "round")
}

/** All of it comes down on his head. */
const topple = (foe: Foe, run: Run) => {
  const { dishes, falls } = trayOf(foe)
  const load = loadOf(foe)
  antic(foe, run, "crashes")
  const top = foe.y - foe.height
  dishes.forEach((shot, i) => {
    const x = foe.x + (i % 2 ? 50 : -50)
    run.events.push({ type: "burst", x, y: top - i * 16, shot })
  })
  foe.attack = "down"
  setMood(foe, "rest")
  const harm = Math.min(foe.health - 1, load * TOWER_TAKES * HEALTH)
  setTray(foe, { dishes: [], falls: falls + 1, had: foe.health - harm })
  // The last blow is the hero's: a tower fells nobody by itself.
  foe.health -= harm
}

/** So much more he takes before he gets up. */
const staysFor = (foe: Foe) =>
  MOST_AT_ONCE * HEALTH - (trayOf(foe).had - foe.health)

const lieThere = (foe: Foe, run: Run) => {
  foe.vx = 0
  foe.vy = Math.min(22, foe.homeY - foe.y)
  const isRoused = foe.moodSteps >= LEAST_DOWN && staysFor(foe) <= 0
  if (foe.moodSteps < DOWN_STEPS && !isRoused) return
  antic(foe, run, "rises")
  // One plate is still whole, and he has it on his tray again at once.
  setTray(foe, { dishes: ["plate"], since: 0 })
  const next = PHASES.at(foe.cracks + 1)
  // He is behind with the dinner, and serves at once.
  if (next && foe.health <= next.from * HEALTH) wait(foe)
  else begin(foe, run, choose(foe, run))
}

const wake = (foe: Foe, run: Run) => {
  foe.safeSteps = 2
  turnToHero(foe, run)
  if (foe.moodSteps < WAKE_STEPS) return
  antic(foe, run, "wakes")
  wait(foe)
}

const crack = (foe: Foe, run: Run) => {
  foe.cracks += 1
  foe.turns = 0
  foe.attack = "crack"
  setMood(foe, "idle")
  run.events.push({ type: "crack", x: foe.x, y: foe.y - foe.height / 2 })
  antic(foe, run, foe.cracks === 1 ? "opens" : "lights")
}

const act = (foe: Foe, run: Run) => {
  if (!foe.tray) {
    setTray(foe, {})
    if (foe.mood === "idle") foe.attack = "wake"
  }
  const { since, bare, dishes } = trayOf(foe)
  setTray(foe, { since: since + 1, bare: bare + 1 })
  if (since > KEEPS && dishes.length > 0 && !isFull(foe)) {
    setTray(foe, { since: 0, dishes: dishes.slice(0, -1) })
    antic(foe, run, "clears")
  }
  if (foe.attack === "wake") {
    wake(foe, run)
    return
  }
  if (isDown(foe)) {
    lieThere(foe, run)
    return
  }
  if (foe.attack === "crack") {
    foe.vx = 0
    foe.vy = foe.homeY - foe.y
    if (foe.moodSteps >= CRACK_STEPS) wait(foe)
    return
  }
  if (foe.attack === "totter") {
    totter(foe, run)
    return
  }
  if (isWaiting(foe)) {
    const next = PHASES.at(foe.cracks + 1)
    if (next && foe.health <= next.from * HEALTH) crack(foe, run)
    else attend(foe, run)
    return
  }
  attack(foe, run)
}

/** Whatever is sent to him he has to catch: he has never dropped anything. */
const feels = (foe: Foe, run: Run, { kind, look }: Felt) => {
  if (!foe.tray || isDown(foe) || foe.attack === "wake") return
  if (isDish(look)) {
    const { dishes } = trayOf(foe)
    setTray(foe, { dishes: [...dishes, look], since: 0 })
    antic(foe, run, look === "plate" ? "catches" : "heaves")
    if (loadOf(foe) > MOST || (isAirborne(foe) && loadOf(foe) > 1)) {
      topple(foe, run)
      return
    }
    if (!isFull(foe) || foe.attack === "totter") return
    foe.attack = "totter"
    setMood(foe, "rest")
    setTray(foe, { leans: run.hero.x < foe.x ? 1 : -1 })
    antic(foe, run, "totters")
    return
  }
  const isHard =
    kind === "swing" ||
    kind === "plunge" ||
    kind === "throw" ||
    kind === "slam" ||
    kind === "knack"
  if (isHard && isFull(foe)) topple(foe, run)
}

const yields = (foe: Foe): number => {
  if (isDown(foe)) return 1
  const held = YIELDS[Math.min(loadOf(foe), 3)] ?? 1
  return hasServed(foe) ? Math.max(HAS_SERVED, held) : held
}

/**
 * A boss: a butler who has kept a wedding dinner warm for a hundred years. His tray keeps
 * every blow off him. But he has never dropped a dish, and has to catch whatever is sent
 * back to him, until he totters about under a tower of it. Then a tap is enough.
 */
export const butlerfly: FoeKind = {
  name: "Butlerfly",
  mark: "F",
  width: 84,
  height: 214,
  health: HEALTH,
  fury: ({ cracks }) => PHASES[cracks].fury,
  weight: 100,
  touch: 24,
  gold: 170,
  isBoss: true,
  flies: true,
  parts: (foe) => partsOf(foe, towerOf(foe)),
  isHarmless: (foe) => !isFlicking(foe),
  isBodyHarmless: () => true,
  // His tray is no guard that he holds up now and then: it is always there.
  isStone: true,
  yields,
  softness: (foe) => (isDown(foe) ? DOWN_SOFT : 1),
  // Under his tower a tap is enough, and it all comes down on him.
  opening: (foe) => {
    if (foe.attack === "totter")
      return opensFor(TOTTERS - foe.moodSteps, TOTTERS)
    if (!isDown(foe)) return null
    return opensFor(DOWN_STEPS - foe.moodSteps, DOWN_STEPS, staysFor(foe))
  },
  feels,
  act,
}
