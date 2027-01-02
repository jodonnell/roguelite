import { CELL } from "@/src/sim/grid"
import { pick } from "@/src/sim/random"
import { opened } from "@/src/sim/revenge/revenge"
import type { Run } from "@/src/sim/state"
import {
  antic,
  ATTACKS,
  catches,
  goToCloth,
  isHarmful,
  isRally,
  isServed,
  partsOf,
  RINGS_BEFORE,
  riseTo,
} from "./butlerflyAttacks"
import { type DishName, setTray, towerOf, trayOf } from "./butlerflyTray"
import { type Felt, type Foe, type FoeKind, setMood, turnToHero } from "./foe"
import { opensFor } from "./opening"

/** How he is after each time that he has cracked. */
type Phase = Readonly<{
  /** With so much of his health left, this begins. */
  from: number
  /** His wind-ups are this much of what they are at first. */
  pace: number
  /** How fast he comes at the hero, and how high over the floor. */
  walks: number
  hovers: number
  tower: readonly DishName[]
  /** What he does, a row at a time. He goes through them once, and then chooses. */
  rows: readonly (readonly string[])[]
}>

const HEALTH = 1500
const CHINA = ["plate", "plate", "cloche", "plate"] as const
export const PHASES: readonly Phase[] = [
  {
    from: 1,
    pace: 1,
    walks: 4.6,
    hovers: 0,
    tower: CHINA,
    rows: [["cloche"], ["napkin", "cloche"], ["tray"], ["napkin", "china"]],
  },
  {
    from: 0.68,
    pace: 0.96,
    walks: 5,
    hovers: 44,
    tower: CHINA,
    rows: [["above", "cloche"], ["soup", "napkin"], ["tray"]],
  },
  {
    from: 0.36,
    pace: 0.92,
    walks: 5.6,
    hovers: 0,
    tower: ["pudding"],
    rows: [["napkin", "napkin", "cloche"], ["pudding"], ["above", "cloche"]],
  },
]

export const WAKE_STEPS = 70
const CRACK_STEPS = 46
/** He comes as near as this, and begins at the latest after so long. */
const CLOSE = 2.6 * CELL
const COMES_FOR = 75
/** After a row that hit nobody he is out of breath for so long. */
const BREATH = 170
/** After any other he only looks who wants more, unless they are still at his feet. */
const LOOKS_FOR = 44
/** His dome, clapped over somebody, hurts so much more than all else. */
const LID_FURY = 2
/** Whoever is this near is at his feet, and after so long he minds. */
const AT_HIS_FEET = 3.4 * CELL
const MINDS_AFTER = 80
/** So long he sits in the pieces, and all counts for more there. */
const DOWN_STEPS = 200
const DOWN_SOFT = 2
/** Whoever stands higher than this is over him, and not before him. */
const HEAD_HIGH = 150

const phaseOf = ({ cracks }: Foe) => PHASES[cracks]
const isAtFeet = (foe: Foe, { hero }: Run) =>
  Math.abs(hero.x - foe.x) < AT_HIS_FEET
const isDown = ({ attack }: Foe) => attack === "down"

/** He drives nobody into a corner. */
const CORNER = 2 * CELL
const insideOf = (run: Run, x: number) => {
  const wide = run.rooms[run.at].grid[0].length * CELL
  return Math.min(wide - CORNER, Math.max(CORNER, x))
}

/** To serve he steps back, or past the hero if there is a wall behind him. */
const SERVES_FROM = 5 * CELL
const STEPS_BACK = 11
const servesFrom = (foe: Foe, run: Run): number => {
  const { x } = run.hero
  const side = foe.x < x ? -1 : 1
  const [here, there] = [side, -side].map((way) =>
    insideOf(run, x + way * SERVES_FROM),
  )
  const isCornered = Math.abs(here - x) < SERVES_FROM * 0.7
  return isCornered ? there : here
}
const stepBack = (foe: Foe, run: Run) => {
  if (foe.moodSteps <= 1) foe.aimX = servesFrom(foe, run)
  const far = foe.aimX - foe.x
  foe.vx = Math.sign(far) * Math.min(STEPS_BACK, Math.abs(far))
  // Only from there is it seen what he is up to.
  if (Math.abs(far) > STEPS_BACK) foe.moodSteps = Math.min(foe.moodSteps, 20)
  turnToHero(foe, run)
}

const begin = (foe: Foe, run: Run) => {
  const [attack, ...row] = trayOf(foe).row
  foe.attack = attack
  setMood(foe, "windup")
  turnToHero(foe, run)
  const isUpward = run.hero.y < foe.y - HEAD_HIGH
  setTray(foe, { row, isUpward, rally: 0 })
}

/** He is done with what he did, and comes on. His hand is full again, whatever was on it. */
const comeOn = (foe: Foe) => {
  foe.attack = ""
  setMood(foe, "idle")
  setTray(foe, { dishes: phaseOf(foe).tower, isBare: false })
}

const chooseRow = (foe: Foe, run: Run) => {
  const { rows } = phaseOf(foe)
  const { last, stays } = trayOf(foe)
  setTray(foe, { hasHit: false })
  // Whoever stays at his feet is served first, and his turn is still to come.
  if (stays >= MINDS_AFTER) {
    setTray(foe, { row: ["lid"], stays: 0 })
    return
  }
  const isFirst = foe.turns < rows.length
  const others = rows.map((_, i) => i).filter((i) => i !== last)
  const which = isFirst ? foe.turns : pick(run, others)
  const row = foe.turns === 0 ? opened(foe, run, rows[0]) : rows[which]
  foe.turns += 1
  setTray(foe, { last: which, row })
}

/** He comes at the hero, and brings the next course. */
const attend = (foe: Foe, run: Run) => {
  const { walks, hovers } = phaseOf(foe)
  turnToHero(foe, run)
  const isNear = Math.abs(run.hero.x - foe.x) < CLOSE
  foe.vx = isNear ? 0 : foe.facing * walks
  riseTo(foe, hovers)
  if (foe.moodSteps < (isNear ? 14 : COMES_FOR)) return
  chooseRow(foe, run)
  begin(foe, run)
}

/** What he has thrown is still on its way, to the hero or back to him. */
const isInAir = ({ shots }: Run, look: string) =>
  shots.some((shot) => shot.look === look)

/** What he does on his feet, also once he flies. */
const GROUNDED: readonly string[] = ["cloche", "cloth", "lid"]

/** For so long he winds up for what he does now. */
export const windupOf = (foe: Foe): number =>
  Math.ceil((ATTACKS[foe.attack]?.windupSteps ?? 0) * phaseOf(foe).pace)

const attack = (foe: Foe, run: Run) => {
  const { attack: name, moodSteps } = foe
  const { strike, restSteps } = ATTACKS[name]
  const { walks, hovers } = phaseOf(foe)
  foe.vx = 0
  foe.vy = 0
  if (foe.mood === "strike") {
    if (!strike(foe, run)) return
    // He has bent down so far for nobody that it all slides off his hand.
    if (name === "lid" && !trayOf(foe).hasHit) topple(foe, run)
    else setMood(foe, "rest")
    return
  }
  riseTo(foe, GROUNDED.includes(name) ? 0 : hovers)
  if (foe.mood === "windup") {
    if (name === "cloth") goToCloth(foe, run)
    if (isServed(name)) stepBack(foe, run)
    // His napkin only reaches so far, so he comes along with it.
    const far = (run.hero.x - foe.x) * foe.facing
    if (name === "napkin" && far > CLOSE) foe.vx = foe.facing * walks
    const left = windupOf(foe) - foe.moodSteps
    if (left === RINGS_BEFORE) antic(foe, run, "rings")
    if (left <= 0) setMood(foe, "strike")
    return
  }
  if (isRally(name) && isInAir(run, name)) {
    turnToHero(foe, run)
    return
  }
  if (moodSteps < restSteps) return
  const { row, hasHit } = trayOf(foe)
  if (name === "cloth") split(foe, run)
  else if (row.length > 0) begin(foe, run)
  else if (hasHit) {
    const looksFor = isAtFeet(foe, run) ? 0 : LOOKS_FOR
    if (moodSteps >= restSteps + looksFor) comeOn(foe)
  } else {
    foe.attack = "breath"
    setMood(foe, "rest")
  }
}

/** All of it comes down on his head. */
const topple = (foe: Foe, run: Run) => {
  antic(foe, run, "crashes")
  const top = foe.y - foe.height
  trayOf(foe).dishes.forEach((shot, i) => {
    const x = foe.x + (i % 2 ? 50 : -50)
    run.events.push({ type: "burst", x, y: top - i * 16, shot: shot === "cloche" ? "tray" : shot }) // prettier-ignore
  })
  foe.attack = "down"
  setMood(foe, "rest")
  setTray(foe, { dishes: [], row: [], stays: 0, rally: 0, isBare: true })
}

const lieThere = (foe: Foe, run: Run) => {
  foe.vx = 0
  riseTo(foe, 0, 22)
  if (foe.moodSteps < DOWN_STEPS) return
  antic(foe, run, "rises")
  comeOn(foe)
}

const wake = (foe: Foe, run: Run) => {
  foe.safeSteps = 2
  turnToHero(foe, run)
  if (foe.moodSteps < WAKE_STEPS) return
  antic(foe, run, "wakes")
  comeOn(foe)
}

/** The fight becomes another one, and everybody sees why. */
const split = (foe: Foe, run: Run) => {
  foe.attack = "crack"
  setMood(foe, "idle")
  run.events.push({ type: "crack", x: foe.x, y: foe.y - foe.height / 2 })
  antic(foe, run, foe.cracks === 1 ? "opens" : "lights")
  setTray(foe, { dishes: phaseOf(foe).tower })
}

const crack = (foe: Foe, run: Run) => {
  foe.cracks += 1
  foe.turns = 0
  setTray(foe, { last: -1 })
  // The cloth comes off the table first, and then his coat splits.
  if (foe.cracks === 1) {
    setTray(foe, { row: ["cloth"] })
    begin(foe, run)
  } else split(foe, run)
}

const keepOut = (foe: Foe, run: Run) => {
  const to = insideOf(run, foe.x + foe.vx)
  const way = to - foe.x
  // He walks out of it, if he is in it.
  foe.vx = Math.sign(way) * Math.min(Math.abs(way), Math.max(6, Math.abs(foe.vx))) // prettier-ignore
}

/** Whether he can be struck at leisure: he has missed, or something fell on his head. */
const isAtRest = ({ attack }: Foe) => attack === "breath" || attack === "down"

/** Then he minds nobody at his feet, and nor does he right after he has clapped. */
const isPatient = (foe: Foe) => isAtRest(foe) || foe.attack === "lid"

/** He sees who stays at his feet, and whom he has hit. */
const watch = (foe: Foe, run: Run) => {
  const { hero } = run
  const { bare, stays, sees, hasHit } = trayOf(foe)
  const isHurt = hero.health < sees
  setTray(foe, {
    bare: bare < 0 ? bare : bare + 1,
    sees: hero.health,
    // Whom he has met he hasn't missed, whether that hurt or not.
    hasHit: hasHit || isHurt || catches(foe, run),
    stays: isPatient(foe)
      ? 0
      : Math.max(0, stays + (isAtFeet(foe, run) ? 1 : -2)),
  })
}

const act = (foe: Foe, run: Run) => {
  if (!foe.tray) {
    setTray(foe, { dishes: PHASES[0].tower, sees: run.hero.health })
    if (foe.mood === "idle") foe.attack = "wake"
  }
  watch(foe, run)
  if (foe.attack === "wake") wake(foe, run)
  else if (isDown(foe)) lieThere(foe, run)
  else if (foe.attack === "crack") {
    foe.vx = 0
    riseTo(foe, phaseOf(foe).hovers)
    if (foe.moodSteps >= CRACK_STEPS) comeOn(foe)
  } else if (foe.attack === "breath") {
    foe.vx = 0
    riseTo(foe, 0)
    if (foe.moodSteps >= BREATH) comeOn(foe)
  } else if (foe.mood === "idle" || !(foe.attack in ATTACKS)) {
    const next = PHASES.at(foe.cracks + 1)
    if (next && foe.health <= next.from * HEALTH) crack(foe, run)
    else attend(foe, run)
  } else attack(foe, run)
  keepOut(foe, run)
}

/** What he threw himself and gets back, he feels. */
const feels = (foe: Foe, run: Run, { look }: Felt) => {
  if (isDown(foe) || foe.attack === "crack" || foe.attack === "cloth") return
  if (look !== "tray" && look !== "pudding") return
  const { rally } = trayOf(foe)
  // He hits it back once in the second part, and twice in the last.
  if (rally >= foe.cracks || foe.attack !== look) topple(foe, run)
  else {
    setTray(foe, { rally: rally + 1 })
    turnToHero(foe, run)
    setMood(foe, "strike")
  }
}

/**
 * A boss: a butler who has kept a wedding dinner warm for a hundred years. Every blow
 * counts. Only when he has missed is he out of breath. Whoever stays at his feet has his dome
 * come down on them, and if there is nobody under it, his tower falls on his own head. What
 * he throws can be struck back at him, and his tray he strikes back himself, until he misses.
 */
export const butlerfly: FoeKind = {
  name: "Butlerfly",
  mark: "F",
  width: 96,
  height: 250,
  health: HEALTH,
  fury: ({ attack }) => (attack === "lid" ? LID_FURY : 1),
  weight: 100,
  touch: 17,
  gold: 170,
  isBoss: true,
  flies: true,
  parts: (foe) => partsOf(foe, towerOf(foe)),
  isHarmless: (foe) => !isHarmful(foe),
  isBodyHarmless: () => true,
  softness: (foe) => (isDown(foe) ? DOWN_SOFT : 1),
  opening: (foe) =>
    isDown(foe) ? opensFor(DOWN_STEPS - foe.moodSteps, DOWN_STEPS) : null,
  feels,
  act,
}
