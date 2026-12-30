import { draw, pick } from "@/src/sim/random"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { type Foe, type FoeKind, setMood, turnToHero } from "./foe"

type Attack = Readonly<{
  windupSteps: number
  restSteps: number
  /** Does a step of the strike. Tells whether it is over. */
  strike: (foe: Foe, run: Run) => boolean
}>

const CREEP_SPEED = 2.4
const IDLE_STEPS = 34
const HEALTH = 3600
/** With less than half its health it hurries: its times are this much of it. */
const HURRY = 0.72

const WAVE_SPEED = 11
const SCUTTLE_SPEED = 17
const CHIPS = 5
const CHIP_GRAVITY = 0.42
const CHIP_FLIGHT = 74

/** It bears so many bounces in a row, then it rings the hero off. */
const BEARS_BOUNCES = 3
const KNELL_SIZE = 330
const KNELL_STEPS = 18

const thud = (foe: Foe, run: Run) =>
  run.events.push({ type: "thud", x: foe.x, y: foe.y })

const ATTACKS: Readonly<Record<string, Attack>> = {
  /** Slams its bell down: a wave runs along the floor each way. Jump. */
  toll: {
    windupSteps: 50,
    restSteps: 50,
    strike(foe, run) {
      if (foe.moodSteps > 1) return foe.moodSteps > 16
      for (const way of [1, -1]) {
        launch(run, {
          look: "wave",
          size: 62,
          damage: 24,
          gravity: 0,
          x: foe.x + (way * foe.width) / 2,
          y: foe.y,
          vx: way * WAVE_SPEED,
          vy: 0,
        })
      }
      thud(foe, run)
      return false
    },
  },
  /** Runs straight into the far wall. Jump over it, then hit it. */
  scuttle: {
    windupSteps: 42,
    restSteps: 84,
    strike(foe, run) {
      if (foe.moodSteps > 2 && foe.hitWall) {
        foe.vx = 0
        thud(foe, run)
        return true
      }
      foe.vx = foe.facing * SCUTTLE_SPEED
      return false
    },
  },
  /** Throws chips of its bell high up, to come down around the hero. */
  peal: {
    windupSteps: 46,
    restSteps: 56,
    strike(foe, run) {
      if (foe.moodSteps > 1) return foe.moodSteps > 24
      const y = foe.y - foe.height
      const down = run.hero.y - run.hero.height / 2 - y
      for (let i = 0; i < CHIPS; i += 1) {
        const aside = (i - (CHIPS - 1) / 2) * 230 + draw(run, 60) - 30
        launch(run, {
          look: "chip",
          size: 36,
          damage: 20,
          gravity: CHIP_GRAVITY,
          x: foe.x,
          y,
          vx: (run.hero.x + aside - foe.x) / CHIP_FLIGHT,
          vy: down / CHIP_FLIGHT - (CHIP_GRAVITY * CHIP_FLIGHT) / 2,
        })
      }
      return false
    },
  },
}

/**
 * Its answer to a hero that bounces on it again and again: its bell hums, then
 * rings all that is over it away. Get down and aside, and hit it from there.
 */
const shrug: Attack = {
  windupSteps: 34,
  restSteps: 66,
  strike(foe, run) {
    if (foe.moodSteps > 1) return foe.moodSteps > KNELL_STEPS
    launch(run, {
      look: "knell",
      size: KNELL_SIZE,
      damage: 14,
      gravity: 0,
      x: foe.x,
      y: foe.y - foe.height * 0.75,
      vx: 0,
      vy: 0,
      lasts: KNELL_STEPS,
      goesOn: true,
    })
    return false
  },
}

const paceOf = ({ health }: Foe) => (health < HEALTH / 2 ? HURRY : 1)

const names = Object.keys(ATTACKS)

/** The boss: an old crab that lives in a cracked bell. */
export const tollcrab: FoeKind = {
  name: "Tollcrab",
  mark: "X",
  width: 230,
  height: 190,
  health: HEALTH,
  weight: 40,
  touch: 24,
  gold: 220,
  isBoss: true,
  pace: paceOf,
  act(foe, run) {
    const pace = paceOf(foe)
    const isBusy = foe.mood === "strike" || foe.attack === "shrug"
    if (foe.bounces >= BEARS_BOUNCES && !(isBusy && foe.mood !== "idle")) {
      foe.attack = "shrug"
      setMood(foe, "windup")
    }
    const attack = foe.attack === "shrug" ? shrug : ATTACKS[foe.attack]
    switch (foe.mood) {
      case "idle":
        turnToHero(foe, run)
        foe.vx = foe.facing * CREEP_SPEED
        if (foe.moodSteps < IDLE_STEPS * pace) break
        foe.attack = pick(
          run,
          names.filter((name) => name !== foe.attack),
        )
        setMood(foe, "windup")
        break
      case "windup":
        foe.vx = 0
        if (foe.moodSteps >= attack.windupSteps * pace) setMood(foe, "strike")
        break
      case "strike":
        if (attack.strike(foe, run)) setMood(foe, "rest")
        break
      case "rest":
        foe.vx = 0
        if (foe.moodSteps >= attack.restSteps * pace) setMood(foe, "idle")
        break
    }
  },
}
