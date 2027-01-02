import { CELL } from "@/src/sim/grid"
import { pick } from "@/src/sim/random"
import { opened } from "@/src/sim/revenge/revenge"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import {
  antic,
  ATTACKS,
  goToCloth,
  isHarmful,
  isRally,
  partsOf,
  riseTo,
} from "./butlerflyAttacks"
import {
  type DishName,
  leanOf,
  setTray,
  towerOf,
  trayOf,
} from "./butlerflyTray"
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
  fury: number
}>

const HEALTH = 2600
const CHINA = ["plate", "plate", "cloche", "plate"] as const
export const PHASES: readonly Phase[] = [
  {
    from: 1,
    pace: 1,
    walks: 4.6,
    hovers: 0,
    tower: CHINA,
    rows: [["cloche"], ["napkin", "cloche"], ["tray"], ["napkin", "china"]],
    fury: 1,
  },
  {
    from: 0.68,
    pace: 0.94,
    walks: 5,
    hovers: 44,
    tower: CHINA,
    rows: [["above", "cloche"], ["soup", "napkin"], ["tray"]],
    fury: 1,
  },
  {
    from: 0.36,
    pace: 0.86,
    walks: 5.6,
    hovers: 0,
    tower: ["pudding"],
    rows: [["napkin", "napkin", "cloche"], ["pudding"], ["above", "cloche"]],
    fury: 1,
  },
]

export const WAKE_STEPS = 70
const CRACK_STEPS = 46
/** He comes as near as this, and begins at the latest after so long. */
const CLOSE = 2.6 * CELL
const COMES_FOR = 55
/** To whoever is further away than this he comes with his dome. */
const FAR = 7.5 * CELL
/** After each row he is out of breath for so long. */
const BREATH = 66
/** Blows are one after the other if no more than this is between them. */
const IN_A_ROW = 130
/** What he was struck with himself shakes him so much more. */
const PLATE_SHAKES = 0.03
/** So long he sits in the pieces, and all counts for more there. */
const DOWN_STEPS = 140
const DOWN_SOFT = 1.5
/** Whoever stands higher than this is over him, and not before him. */
const HEAD_HIGH = 130

const phaseOf = ({ cracks }: Foe) => PHASES[cracks]
const isDown = ({ attack }: Foe) => attack === "down"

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
  const { last } = trayOf(foe)
  const isFirst = foe.turns < rows.length
  const others = rows.map((_, i) => i).filter((i) => i !== last)
  const which = isFirst ? foe.turns : pick(run, others)
  const row = foe.turns === 0 ? opened(foe, run, rows[0]) : rows[which]
  const isFar = Math.abs(run.hero.x - foe.x) > FAR
  const nears = isFar && foe.turns > 0 && !isRally(row[0])
  foe.turns += 1
  setTray(foe, { last: which, row: nears ? ["cloche", ...row] : row })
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

const attack = (foe: Foe, run: Run) => {
  const { attack: name, moodSteps } = foe
  const { windupSteps, strike, restSteps } = ATTACKS[name]
  const { pace, walks, hovers } = phaseOf(foe)
  foe.vx = 0
  foe.vy = 0
  if (foe.mood === "strike") {
    if (strike(foe, run)) setMood(foe, "rest")
    return
  }
  riseTo(foe, name === "cloche" || name === "cloth" ? 0 : hovers)
  if (foe.mood === "windup") {
    if (name === "cloth") goToCloth(foe, run)
    // His napkin only reaches so far, so he comes along with it.
    const far = (run.hero.x - foe.x) * foe.facing
    if (name === "napkin" && far > CLOSE) foe.vx = foe.facing * walks
    if (foe.moodSteps >= windupSteps * pace) setMood(foe, "strike")
    return
  }
  if (isRally(name) && isInAir(run, name)) {
    turnToHero(foe, run)
    return
  }
  if (moodSteps < restSteps) return
  if (name === "cloth") split(foe, run)
  else if (trayOf(foe).row.length > 0) begin(foe, run)
  else {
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
  setTray(foe, { dishes: [], row: [], shaken: 0, rally: 0, isBare: true })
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

/** At dessert both ends of the hall burn, for as long as he is there. */
const EMBER = { look: "puddle", size: 44, damage: 12, gravity: 0 } as const
const EMBERS = 3
const keepFire = (foe: Foe, run: Run) => {
  const wide = run.rooms[run.at].grid[0].length * CELL
  const edge = CELL + EMBERS * EMBER.size
  const places = Array.from({ length: EMBERS }, (_, i) => {
    const x = CELL + (i + 0.5) * EMBER.size
    return [x, wide - x]
  }).flat()
  for (const x of places) {
    const isThere = run.shots.some((shot) => shot.look === "puddle" && shot.x === x) // prettier-ignore
    if (isThere) continue
    launch(run, { ...EMBER, x, y: foe.homeY, vx: 0, vy: 0, lasts: 60, waits: 40 }) // prettier-ignore
  }
  for (const shot of run.shots) {
    const isAtEdge = shot.x < edge || shot.x > wide - edge
    if (shot.look === "puddle" && isAtEdge) shot.lasts = shot.age + 50
  }
}

/** He drives nobody into a corner, and least of all into one that burns. */
const CORNERS = [2, 2, 5.5].map((cells) => cells * CELL)
const keepOut = (foe: Foe, run: Run) => {
  const wide = run.rooms[run.at].grid[0].length * CELL
  const corner = CORNERS[foe.cracks]
  const to = Math.min(wide - corner, Math.max(corner, foe.x + foe.vx))
  const way = to - foe.x
  // He walks out of it, if he is in it.
  foe.vx = Math.sign(way) * Math.min(Math.abs(way), Math.max(6, Math.abs(foe.vx))) // prettier-ignore
}

const act = (foe: Foe, run: Run) => {
  if (!foe.tray) {
    setTray(foe, { dishes: PHASES[0].tower, had: foe.health })
    if (foe.mood === "idle") foe.attack = "wake"
  }
  const { quiet, bare, shaken } = trayOf(foe)
  const isOver = quiet >= IN_A_ROW
  setTray(foe, {
    quiet: quiet + 1,
    bare: bare < 0 ? bare : bare + 1,
    shaken: isOver ? Math.max(0, shaken - 0.002) : shaken,
  })
  if (foe.cracks === 2) keepFire(foe, run)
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

/** Each blow has his tower lean further, and what he threw himself the most. */
const feels = (foe: Foe, run: Run, { look }: Felt) => {
  const { had, rally, shaken } = trayOf(foe)
  const lost = Math.max(0, had - foe.health) / HEALTH
  setTray(foe, { had: foe.health, quiet: 0 })
  if (isDown(foe) || foe.attack === "crack" || foe.attack === "cloth") return
  if (look === "tray" || look === "pudding") {
    // He hits it back once in the second part, and twice in the last.
    if (rally >= foe.cracks || foe.attack !== look) topple(foe, run)
    else {
      setTray(foe, { rally: rally + 1 })
      turnToHero(foe, run)
      setMood(foe, "strike")
    }
    return
  }
  const more = look === "plate" ? PLATE_SHAKES : 0
  setTray(foe, { shaken: shaken + lost + more })
  if (leanOf(foe) >= 1) topple(foe, run)
}

/**
 * A boss: a butler who has kept a wedding dinner warm for a hundred years. Every blow
 * counts. Enough of them in a row, and his tower of china comes down on his own head. What
 * he throws can be struck back at him, and his tray he strikes back himself, until he misses.
 */
export const butlerfly: FoeKind = {
  name: "Butlerfly",
  mark: "F",
  width: 84,
  height: 214,
  health: HEALTH,
  fury: ({ cracks }) => PHASES[cracks].fury,
  weight: 100,
  touch: 18,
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
