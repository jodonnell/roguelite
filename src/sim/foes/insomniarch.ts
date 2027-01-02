import { pick } from "@/src/sim/random"
import { CELL } from "@/src/sim/grid"
import { opened } from "@/src/sim/revenge/revenge"
import type { Run } from "@/src/sim/state"
import { opensFor } from "./opening"
import { type Foe, type FoeKind, setMood } from "./foe"
import { antic, ATTACKS, isFlat, partsOf, walkTo } from "./insomniarchAttacks"
import { loudestIn, setVigil, sideOf, vigilOf } from "./insomniarchEars"

/** What he does one after the other, before he has to yawn. */
type Row = readonly string[]

/** How he is after each time that he has cracked. */
type Phase = Readonly<{
  from: number
  pace: number
  /** At first he shows these, in this order. After that he does as he likes. */
  shows: readonly Row[]
  rows: readonly Row[]
  /** For so long he yawns after a row. */
  yawns: number
  /** He comes at the hero so fast. */
  speed: number
}>

const HEALTH = 1400
const HEIGHT = 330
/** As he lies on his face he is only so high. */
const FLAT_HEIGHT = 150
export const PHASES: readonly Phase[] = [
  {
    from: 1,
    pace: 1,
    shows: [["snuff"], ["sheep"], ["crook"]],
    rows: [["snuff", "crook"], ["sheep"], ["crook", "snuff"]],
    yawns: 80,
    speed: 6,
  },
  {
    from: 0.7,
    pace: 0.9,
    shows: [["clocks"], ["sheep", "snuff"]],
    rows: [
      ["clocks", "snuff"],
      ["sheep", "crook"],
      ["snuff", "crook"],
      ["clocks", "sheep"],
    ],
    yawns: 76,
    speed: 7,
  },
  {
    from: 0.38,
    pace: 0.85,
    shows: [["topple"], ["sheep", "topple"]],
    rows: [
      ["snuff", "topple"],
      ["sheep", "crook"],
      ["clocks", "topple"],
      ["crook", "topple"],
      ["sheep", "topple"],
    ],
    yawns: 72,
    speed: 7,
  },
]
export const WAKE_STEPS = 80
const SKIPS_AFTER = 130
const SKIPS_FROM = 20
/** He comes as near as this, and begins from where he is if that takes long. */
const NEAR = 3.4 * CELL
const COMES_FOR = 60
const LINK_STEPS = 14
/** So many sheep, and he is asleep. */
export const SHEEP_TO_SLEEP = 3
/** Each blow counts in full, and for more as he sees stars, and for most as he sleeps. */
const OPEN_SOFT: Readonly<Record<string, number>> = { deaf: 1.3, doze: 2.2 }
/** So much of his health, lost to blows in a row, makes him see stars. */
const DAZED_AT = 0.18
/** That goes on for so long after a blow, and then dies away. */
const DAZED_FOR = 120
const DIES_AWAY = 1 / 90
/** After that his head is harder for a while: it takes so much more the next time. */
const HARDENS = -0.6

/** So many blows from one spot while he yawns, and he strikes at that. */
const STAYS_FOR = 4
const ONE_SPOT = 1.5 * CELL

const phaseOf = ({ cracks }: Foe) => PHASES[cracks]

/** For how long he does nothing, by why. */
const LASTS: Readonly<Record<string, number>> = {
  deaf: 110,
  doze: 150,
  crack: 44,
}
/** He sleeps, or sees stars. */
export const isOpen = ({ attack, mood }: Foe) =>
  mood === "rest" && (attack === "deaf" || attack === "doze")

const fallOpen = (foe: Foe, run: Run, how: "deaf" | "doze", what: string) => {
  foe.attack = how
  foe.vx = 0
  setMood(foe, "rest")
  setVigil(foe, { cone: null, daze: HARDENS, row: [] })
  antic(foe, run, what)
}

/** Whoever has struck him again and again from one spot, and is there yet. */
const isStoodBy = (foe: Foe, run: Run) =>
  vigilOf(foe).stays >= STAYS_FOR && Math.abs(run.hero.x - foe.x) < NEAR

const begin = (foe: Foe, run: Run) => {
  let { row } = vigilOf(foe)
  if (row.length === 0) {
    row = choose(foe, run)
    foe.turns += 1
  }
  const [attack, ...rest] = row
  foe.attack = attack
  foe.aimX = loudestIn(run)
  foe.facing = sideOf(foe, foe.aimX)
  setMood(foe, "windup")
  setVigil(foe, { row: rest, did: attack, cone: null, sent: 0 })
}

/** At first what is new, then what he likes, but nothing twice. */
const choose = (foe: Foe, run: Run): Row => {
  const { shows, rows } = phaseOf(foe)
  const names = opened(
    foe,
    run,
    shows.map(([name]) => name),
  )
  if (foe.turns < names.length) {
    const name = names[foe.turns]
    return shows.find(([one]) => one === name) ?? [name]
  }
  const { did } = vigilOf(foe)
  return pick(
    run,
    rows.filter(([name]) => name !== did),
  )
}

/** He is through with an attack. He goes on with his row, or has to yawn. */
const finish = (foe: Foe, run: Run) => {
  foe.vx = 0
  setVigil(foe, { cone: null })
  const isOver = vigilOf(foe).row.length === 0 && foe.attack !== "topple"
  foe.attack = isOver ? "tired" : ""
  setMood(foe, isOver ? "rest" : "idle")
  if (isOver) antic(foe, run, "yawns")
}

const attack = (foe: Foe, run: Run) => {
  const { windupSteps, warn, strike, restSteps } = ATTACKS[foe.attack]
  const { pace } = phaseOf(foe)
  if (foe.mood === "windup") {
    const steps = windupSteps * pace
    warn(foe, run, foe.moodSteps / steps)
    if (foe.moodSteps >= steps) setMood(foe, "strike")
  } else if (foe.mood === "strike") {
    if (strike(foe, run)) setMood(foe, "rest")
  } else {
    foe.vx = 0
    if (foe.moodSteps >= restSteps) finish(foe, run)
  }
}

/** He comes to where it is loudest. */
const come = (foe: Foe, run: Run) => {
  const to = loudestIn(run)
  const far = Math.abs(to - foe.x)
  foe.facing = sideOf(foe, to)
  if (far > NEAR) walkTo(foe, run, to, phaseOf(foe).speed)
  else foe.vx = 0
  if (foe.moodSteps < LINK_STEPS) return
  if (far <= NEAR || foe.moodSteps > COMES_FOR) begin(foe, run)
}

const wake = (foe: Foe, run: Run) => {
  foe.safeSteps = 2
  foe.vx = 0
  if (foe.moodSteps <= 1) {
    foe.aimX = run.hero.x
    foe.facing = sideOf(foe, run.hero.x)
  }
  const isPastDoor = Math.abs(run.hero.x - foe.aimX) > SKIPS_AFTER
  if (isPastDoor && foe.moodSteps > SKIPS_FROM) foe.moodSteps = WAKE_STEPS
  if (foe.moodSteps < WAKE_STEPS) return
  antic(foe, run, "wakes")
  foe.attack = ""
  setMood(foe, "idle")
}

const crack = (foe: Foe, run: Run) => {
  foe.cracks += 1
  foe.turns = 0
  foe.attack = "crack"
  foe.vx = 0
  setMood(foe, "rest")
  setVigil(foe, { cone: null, row: [], daze: 0 })
  run.events.push({ type: "crack", x: foe.x, y: foe.y - foe.height * 0.9 })
  antic(foe, run, "cracks")
}

/** Blows in a row add up, until he sees stars. */
const feel = (foe: Foe, run: Run) => {
  const { was, since, daze, spot, stays } = vigilOf(foe)
  const { x } = run.hero
  const hasLeft = Math.abs(x - spot) > ONE_SPOT
  const lost = Math.max(0, was - foe.health)
  const isLate = lost === 0 && since > DAZED_FOR
  const more = isOpen(foe) ? 0 : lost / (DAZED_AT * HEALTH)
  setVigil(foe, {
    was: foe.health,
    spot: hasLeft ? x : spot,
    stays: (hasLeft ? 0 : stays) + (lost > 0 ? 1 : 0),
    since: lost > 0 ? 0 : since + 1,
    daze: isLate && daze > 0 ? Math.max(0, daze - DIES_AWAY) : daze + more,
  })
  if (vigilOf(foe).daze >= 1) fallOpen(foe, run, "deaf", "dazed")
}

const act = (foe: Foe, run: Run) => {
  if (!foe.vigil) {
    setVigil(foe, { was: foe.health })
    if (foe.mood === "idle") foe.attack = "wake"
  }
  foe.vy = 0
  if (foe.attack === "wake") {
    wake(foe, run)
    return
  }
  feel(foe, run)
  const after = PHASES.at(foe.cracks + 1)
  const mayCrack = foe.mood !== "strike" && !isOpen(foe)
  if (after && foe.health <= after.from * HEALTH && mayCrack) crack(foe, run)
  if (foe.mood === "idle") come(foe, run)
  else if (foe.attack in ATTACKS) attack(foe, run)
  else {
    foe.vx = 0
    if (foe.attack === "tired" && isStoodBy(foe, run)) {
      const isSame = vigilOf(foe).did === "snuff"
      setVigil(foe, { row: [isSame ? "crook" : "snuff"], stays: 0 })
      begin(foe, run)
    } else if (foe.moodSteps >= (LASTS[foe.attack] ?? phaseOf(foe).yawns)) {
      foe.attack = ""
      setMood(foe, "idle")
    }
  }
  foe.height = isFlat(foe) ? FLAT_HEIGHT : HEIGHT
}

/** A sheep has come back to him, and he can't help counting it. */
const count = (foe: Foe, run: Run) => {
  const counted = vigilOf(foe).counted + 1
  setVigil(foe, { counted: counted % SHEEP_TO_SLEEP })
  if (counted < SHEEP_TO_SLEEP) antic(foe, run, counted === 1 ? "one" : "two")
  else fallOpen(foe, run, "doze", "dozes")
}

/**
 * A boss: the first king of the castle, who asked for a little quiet three hundred years
 * ago, and hasn't slept since. He does a thing or two, and then has to yawn. Whoever
 * strikes his sheep back at him has him count them, and at the third he is asleep. His
 * alarm clocks go off in his own ear, if they are struck back. In the end he is so tired
 * that he falls flat on his face, with all his length.
 */
export const insomniarch: FoeKind = {
  name: "Insomniarch",
  mark: "M",
  width: 150,
  height: HEIGHT,
  health: HEALTH,
  weight: 100,
  touch: 20,
  gold: 220,
  isBoss: true,
  flies: true,
  parts: partsOf,
  isHarmless: ({ mood }) => mood !== "strike",
  isBodyHarmless: () => true,
  softness: (foe) => (isOpen(foe) ? OPEN_SOFT[foe.attack] : 1),
  opening(foe) {
    if (!isOpen(foe)) return null
    const steps = LASTS[foe.attack]
    return opensFor(steps - foe.moodSteps, steps)
  },
  feels(foe, run, { look }) {
    if (!foe.vigil || isOpen(foe) || foe.attack === "wake") return
    if (look === "alarm") fallOpen(foe, run, "deaf", "deafened")
    if (look === "sheep") count(foe, run)
  },
  act,
}
