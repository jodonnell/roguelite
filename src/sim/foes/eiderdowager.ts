import { pick, draw } from "@/src/sim/random"
import type { Run } from "@/src/sim/state"
import { ATTACKS, flyTo } from "./eiderdowagerAttacks"
import { type Air, airOf, headOf, PLUMP, SIZES } from "./eiderdowagerCourses"
import { type Foe, type FoeKind, setMood, turnToHero } from "./foe"

/** How she is after each seam that bursts. */
type Phase = Readonly<{
  /** A seam bursts, and this begins, with so much of her health left. */
  from: number
  /** Her wind-ups are this much of what they are at first. */
  pace: number
  idleSteps: number
  attacks: readonly string[]
  /** How she moves between two attacks. */
  move: (foe: Foe, run: Run, air: Air) => void
}>

const HEALTH = 1100
/** From when the hero comes in until she is up in the air, and awake. */
export const WAKE_STEPS = 150
const RISES_AT = 62
const HONKS_AT = 112
export const SEAM_STEPS = 80
/** She bears so many bounces, then none counts until the hero has stood again. */
const BEARS_BOUNCES = 3
const SLIP_SPEED = 30

/** So much of the way to another size she goes in each step. */
const SWELLS = 0.7
const SHRINKS = 0.12

const clamp = (value: number, least: number, most: number) =>
  Math.max(least, Math.min(most, value))

/** Whichever side of the hero there is more room on. */
const roomyWay = ({ hero }: Run, { middle }: Air) => (hero.x > middle ? -1 : 1)

const PHASES: readonly Phase[] = [
  {
    from: 1,
    pace: 1,
    idleSteps: 58,
    attacks: ["swoop", "quills", "tuck", "pillows"],
    /** She glides about, as a dowager does. */
    move(foe, run, air) {
      const x = run.hero.x + roomyWay(run, air) * 430
      const sway = Math.sin(run.step / 24)
      flyTo(foe, x + sway * 120, air.floor - 270 + sway * 46, 10)
    },
  },
  {
    from: 0.67,
    pace: 0.9,
    idleSteps: 50,
    attacks: ["hem", "honk", "moult", "tuck", "quills"],
    /** She flits from one place to the next. */
    move(foe, run, air) {
      if (foe.moodSteps % 24 === 1) {
        const way = roomyWay(run, air)
        const aside = 260 + draw(run, 280)
        foe.aimX = clamp(run.hero.x + way * aside, air.left, air.right)
        foe.aimY = air.floor - 150 - draw(run, 220)
      }
      flyTo(foe, foe.aimX, foe.aimY, 30)
    },
  },
  {
    from: 0.34,
    pace: 0.82,
    idleSteps: 46,
    attacks: ["leak", "hem", "honk", "moult", "swoop"],
    /** There is so little in her that she only hops, and the floor throws her. */
    move(foe, run, air) {
      if (foe.moodSteps === 1) foe.aimX = roomyWay(run, air)
      const hop = Math.abs(Math.sin(foe.moodSteps / 7.4)) * 190
      foe.vx += (foe.aimX * 9 - foe.vx) * 0.2
      foe.vy = clamp(air.floor - hop - foe.y, -24, 24)
    },
  },
]

const paceOf = ({ cracks }: Foe) => PHASES[cracks].pace

/** Nothing can hurt her now, nor in the next step. */
const keepSafe = (foe: Foe) => {
  foe.safeSteps = Math.max(foe.safeSteps, 2)
}

/** She lies folded, stirs, puffs up, rises, and says who she is. */
const wake = (foe: Foe, run: Run, air: Air) => {
  foe.attack = "wake"
  keepSafe(foe)
  turnToHero(foe, run)
  const { moodSteps: steps } = foe
  if (steps < RISES_AT) {
    foe.vx = 0
    foe.vy = 0.5
  } else flyTo(foe, foe.homeX, air.floor - 300, 9)
  if (steps === HONKS_AT) {
    run.events.push({ type: "honk", x: foe.x, y: foe.y - foe.height })
  }
}

/** A seam bursts: all she has thrown is gone, and she gets out of the way. */
const burstSeam = (foe: Foe, run: Run) => {
  foe.cracks += 1
  foe.attack = "seam"
  setMood(foe, "idle")
  run.shots = run.shots.filter(({ isFriendly }) => isFriendly)
  run.events.push({ type: "seam", x: foe.x, y: foe.y - foe.height / 2 })
}

const begin = (foe: Foe, run: Run, air: Air, attack: string) => {
  foe.attack = attack
  setMood(foe, "windup")
  ATTACKS[attack].choose?.(foe, run, air)
  if (!ATTACKS[attack].choose) turnToHero(foe, run)
}

const sizeFor = ({ mood, attack }: Foe) => {
  const { striking, resting } = SIZES[attack] ?? {}
  if (mood === "strike" && striking) return striking
  return mood === "rest" && resting ? resting : PLUMP
}

const towards = (from: number, to: number, part: number) =>
  Math.abs(to - from) < 5 ? to : Math.round(from + (to - from) * part)

/** Gets to the size that she has now, and stays between the walls with it. */
const reshape = (foe: Foe, { left, right, top }: Air) => {
  const { width, height } = sizeFor(foe)
  foe.width = towards(foe.width, width, SWELLS)
  foe.height = towards(
    foe.height,
    height,
    height > foe.height ? SWELLS : SHRINKS,
  )
  foe.x = clamp(foe.x, left + foe.width / 2, right - foe.width / 2)
  foe.y = Math.max(foe.y, top + foe.height)
}

/**
 * A boss: the best quilt of the castle, which has remembered that it was four
 * hundred geese once. She bursts a seam twice as she is beaten, and moves otherwise
 * and knows other things each time. She harms only as she strikes.
 */
export const eiderdowager: FoeKind = {
  name: "Eiderdowager",
  mark: "Q",
  ...PLUMP,
  health: HEALTH,
  weight: 40,
  touch: 32,
  gold: 220,
  isBoss: true,
  flies: true,
  pace: paceOf,
  parts: headOf,
  isHarmless: ({ mood }) => mood !== "strike",
  act(foe, run) {
    const air = airOf(run.rooms[run.at].grid)
    if (!foe.attack) foe.attack = "wake"
    const next = PHASES.at(foe.cracks + 1)
    if (next && foe.health <= next.from * HEALTH) burstSeam(foe, run)
    const phase = PHASES[foe.cracks]
    const attack = ATTACKS[foe.attack]
    const isSlipping = foe.bounces >= BEARS_BOUNCES
    if (isSlipping) {
      keepSafe(foe)
      if (foe.mood === "rest") setMood(foe, "idle")
    }
    switch (foe.mood) {
      case "idle": {
        if (foe.attack === "wake") {
          wake(foe, run, air)
          if (foe.moodSteps < WAKE_STEPS) break
        } else if (foe.attack === "seam") {
          keepSafe(foe)
          turnToHero(foe, run)
          flyTo(foe, air.middle, air.floor - 330, 18)
          if (foe.moodSteps < SEAM_STEPS) break
        } else {
          turnToHero(foe, run)
          phase.move(foe, run, air)
          if (isSlipping) foe.vx = roomyWay(run, air) * SLIP_SPEED
          if (foe.moodSteps < phase.idleSteps) break
        }
        const others = phase.attacks.filter((name) => name !== foe.attack)
        begin(foe, run, air, pick(run, others))
        break
      }
      case "windup": {
        const left =
          attack.windupSteps * phase.pace - attack.settledSteps - foe.moodSteps
        if (left > 0) attack.gather(foe, run, air, Math.ceil(left))
        else {
          foe.vx = 0
          foe.vy = 0
        }
        if (foe.moodSteps >= attack.windupSteps * phase.pace) {
          setMood(foe, "strike")
        }
        break
      }
      case "strike":
        if (!attack.strike(foe, run, air)) break
        setMood(foe, "rest")
        break
      case "rest":
        attack.rest(foe, run, air)
        if (foe.moodSteps >= attack.restSteps) setMood(foe, "idle")
        break
    }
    reshape(foe, air)
  },
}
