import { CELL } from "@/src/sim/grid"
import { pick } from "@/src/sim/random"
import type { Run } from "@/src/sim/state"
import {
  FOE_GRAVITY,
  type Foe,
  type FoeKind,
  setMood,
  turnToHero,
  wayToHero,
} from "./foe"
import { ATTACKS, thud } from "./tollcrabAttacks"
import { clawsOf } from "./tollcrabClaws"

/** How it is after each crack. */
type Phase = Readonly<{
  /** It cracks into this one with so much of its health left. */
  from: number
  /** Its times are this much of what they are at first. */
  pace: number
  attacks: readonly string[]
  /** How it moves between two attacks. */
  move: (foe: Foe, run: Run) => void
}>

const HEALTH = 1500
const IDLE_STEPS = 34
/** After it has come down it stays still for so long. */
const ENTRANCE_STEPS = 64
/** It bears so many bounces in a row, then it rings the hero off. */
const BEARS_BOUNCES = 3
/** For so long it does nothing after a crack. */
const CRACK_STEPS = 60

const CREEP_SPEED = 2.4
const SIDLE_SPEED = 5
const NEAREST = 5.5 * CELL
const FARTHEST = 8 * CELL
const HOP_SPEED = 7
const HOP_UP = 10

const PHASES: readonly Phase[] = [
  {
    from: 1,
    pace: 1,
    attacks: ["toll", "scuttle", "peal"],
    /** It creeps nearer. */
    move(foe, run) {
      turnToHero(foe, run)
      foe.vx = foe.facing * CREEP_SPEED
    },
  },
  {
    from: 0.68,
    pace: 0.86,
    attacks: ["toll", "scuttle", "peal", "echo", "hang"],
    /** It sidles off to where no weapon gets. */
    move(foe, run) {
      turnToHero(foe, run)
      const distance = Math.abs(wayToHero(foe, run).x)
      const way = distance < NEAREST ? -1 : distance > FARTHEST ? 1 : 0
      foe.vx = way * foe.facing * SIDLE_SPEED
    },
  },
  {
    from: 0.34,
    pace: 0.72,
    attacks: ["scuttle", "echo", "hang", "fling"],
    /** It hops at the hero, bell and all. */
    move(foe, run) {
      if (!foe.isGrounded) return
      turnToHero(foe, run)
      foe.vx = foe.facing * HOP_SPEED
      foe.vy = -HOP_UP
    },
  },
]

const paceOf = ({ cracks }: Foe) => PHASES[cracks].pace

/** It cracks further, and is dazed by it, whatever it was about to do. */
const crack = (foe: Foe, run: Run) => {
  foe.cracks += 1
  foe.attack = "crack"
  setMood(foe, "rest")
  run.events.push({ type: "crack", x: foe.x, y: foe.y - foe.height / 2 })
}

/** Comes down from the ceiling, and lets itself be looked at. */
const enter = (foe: Foe, run: Run) => {
  foe.vx = 0
  if (!foe.isGrounded) {
    foe.moodSteps = 0
    // Nothing can hurt it or hold it up until it has landed.
    foe.safeSteps = 1
  } else if (foe.moodSteps === 1) thud(foe, run)
}

const begin = (foe: Foe, attack: string) => {
  foe.attack = attack
  setMood(foe, "windup")
}

/**
 * The boss: an old crab that lives in a cracked bell. It cracks twice more as it is
 * beaten, and moves otherwise and knows more each time.
 */
export const tollcrab: FoeKind = {
  name: "Tollcrab",
  mark: "X",
  width: 230,
  height: 190,
  health: HEALTH,
  weight: 40,
  touch: 22,
  gold: 220,
  isBoss: true,
  fallsIn: 11 * CELL,
  pace: paceOf,
  parts: clawsOf,
  guards({ mood, attack, y, height }, { hero }) {
    // While it moves, or cracks, it has its bell pulled down over all of it.
    if (mood === "idle" || attack === "crack") return true
    if (attack === "scuttle") return mood === "strike"
    return attack === "shrug" && hero.y <= y - height / 2
  },
  act(foe, run) {
    const next = PHASES.at(foe.cracks + 1)
    if (next && foe.health <= next.from * HEALTH) crack(foe, run)
    const isUp = foe.attack === "drop" && foe.mood === "windup"
    const isDazed =
      foe.mood !== "idle" && (foe.attack === "shrug" || foe.attack === "crack")
    const isBusy = foe.mood === "strike" || isUp || isDazed
    if (foe.bounces >= BEARS_BOUNCES && !isBusy) begin(foe, "shrug")
    const phase = PHASES[foe.cracks]
    const attack = ATTACKS[foe.attack]
    switch (foe.mood) {
      case "idle":
        // It has not attacked yet.
        if (!foe.attack) {
          enter(foe, run)
          if (foe.moodSteps < ENTRANCE_STEPS) break
        } else phase.move(foe, run)
        if (foe.moodSteps < IDLE_STEPS * phase.pace || !foe.isGrounded) break
        begin(
          foe,
          pick(
            run,
            phase.attacks.filter(
              (name) =>
                name !== foe.attack && ATTACKS[name].next !== foe.attack,
            ),
          ),
        )
        break
      case "windup":
        foe.vx = 0
        if (attack.hangs) foe.vy = -FOE_GRAVITY
        if (foe.moodSteps >= attack.windupSteps * phase.pace) {
          setMood(foe, "strike")
        }
        break
      case "strike":
        if (!attack.strike(foe, run)) break
        if (attack.next) begin(foe, attack.next)
        else setMood(foe, "rest")
        break
      case "rest": {
        foe.vx = 0
        const steps = attack ? attack.restSteps * phase.pace : CRACK_STEPS
        if (foe.moodSteps >= steps) setMood(foe, "idle")
        break
      }
    }
  },
}
