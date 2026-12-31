import { CELL } from "@/src/sim/grid"
import { draw } from "@/src/sim/random"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { CLAW_REACH } from "./tollcrabClaws"
import { FOE_GRAVITY, type Foe, turnToHero } from "./foe"

type Attack = Readonly<{
  windupSteps: number
  restSteps: number
  /** It hangs in the air during the wind-up. */
  hangs?: boolean
  /** Another attack that it goes on with, instead of a rest. */
  next?: string
  /** Does a step of the strike. Tells whether it is over. */
  strike: (foe: Foe, run: Run) => boolean
}>

const WAVE_SPEED = 11
const ECHO_SPEED = 10
const ECHO_CLEAR = 4 * CELL
const SCUTTLE_SPEED = 17
/** It hauls itself up so high, follows the hero for so long, and no faster. */
const HANGS_AT = 8.5 * CELL
const HANG_STEPS = 95
const HAUL_SPEED = 20
const FOLLOW_SPEED = 9
const BELL_SIZE = 104
/** It is out for so long, and as long on its way back. */
const BELL_STEPS = 60
const BELL_PAST = 2.5 * CELL
const BELL_FARTHEST = 13 * CELL
const CHIPS = 5
const CHIP_GRAVITY = 0.42
const CHIP_FLIGHT = 74

const KNELL_SIZE = 330
const KNELL_STEPS = 18

const gridOf = ({ rooms, at }: Run) => rooms[at].grid

export const thud = (foe: Foe, run: Run) =>
  run.events.push({ type: "thud", x: foe.x, y: foe.y })

/** All that the boss can do. Each has a warning of its own, and an opening after. */
export const ATTACKS: Readonly<Record<string, Attack>> = {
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
          damage: 20,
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
  /**
   * Hums, and the walls send its toll back: a wave from each side. Jump them one
   * by one, or stand where they meet, and jump once. It listens for long after.
   */
  echo: {
    windupSteps: 52,
    restSteps: 100,
    strike(foe, run) {
      if (foe.moodSteps > 1) return foe.moodSteps > 20
      const size = 62
      for (const way of [1, -1]) {
        const edge = CELL + size / 2 + 1
        const x = way > 0 ? edge : gridOf(run)[0].length * CELL - edge
        // Nobody could jump one that begins at their feet.
        if (Math.abs(run.hero.x - x) < ECHO_CLEAR) continue
        launch(run, {
          look: "wave",
          size,
          damage: 17,
          gravity: 0,
          x,
          y: foe.y,
          vx: way * ECHO_SPEED,
          vy: 0,
        })
      }
      return false
    },
  },
  /**
   * Hauls itself up by its own rope, as a bell should hang, and swings along over
   * the hero. It does no harm up there but to who jumps into it.
   */
  hang: {
    windupSteps: 44,
    restSteps: 0,
    next: "drop",
    strike(foe, { hero }) {
      const rise = foe.homeY - HANGS_AT - foe.y
      foe.vy = Math.max(-HAUL_SPEED, Math.min(HAUL_SPEED, rise / 6))
      foe.vy -= FOE_GRAVITY
      const aside = (hero.x - foe.x) / 8
      foe.vx = Math.max(-FOLLOW_SPEED, Math.min(FOLLOW_SPEED, aside))
      return foe.moodSteps > HANG_STEPS
    },
  },
  /** Its rope creaks, and it moves no more: then it lets go. Its bell is stuck. */
  drop: {
    windupSteps: 34,
    restSteps: 120,
    hangs: true,
    strike(foe, run) {
      foe.vx = 0
      if (foe.moodSteps < 2 || !foe.isGrounded) return false
      thud(foe, run)
      return true
    },
  },
  /**
   * Flings its whole bell along the floor, past the hero, and it comes sliding back.
   * Jump it, hit the crab that sits there bare, and mind your back.
   */
  fling: {
    windupSteps: 50,
    restSteps: 56,
    strike(foe, run) {
      foe.vx = 0
      if (foe.moodSteps > 1) return foe.moodSteps > 2 * BELL_STEPS
      turnToHero(foe, run)
      const { x, facing } = foe
      const wall = facing > 0 ? (gridOf(run)[0].length - 1) * CELL : CELL
      const far = Math.min(
        Math.abs(run.hero.x - x) + BELL_PAST,
        Math.abs(wall - x) - BELL_SIZE / 2 - 1,
        BELL_FARTHEST,
      )
      const speed = (2 * far) / BELL_STEPS
      launch(run, {
        look: "bell",
        size: BELL_SIZE,
        damage: 19,
        gravity: 0,
        x,
        y: foe.y,
        vx: facing * speed,
        vy: 0,
        drift: (-facing * speed) / BELL_STEPS,
        lasts: 2 * BELL_STEPS - 2,
        goesOn: true,
      })
      return false
    },
  },
  /**
   * Runs straight into the far wall, claw first, and the claw gets stuck in it.
   * Jump over it, then hit it.
   */
  scuttle: {
    windupSteps: 42,
    restSteps: 84,
    strike(foe, run) {
      const wall = foe.facing > 0 ? (gridOf(run)[0].length - 1) * CELL : CELL
      const left = (wall - foe.x) * foe.facing - CLAW_REACH
      if (left <= 0 || (foe.moodSteps > 2 && foe.hitWall)) {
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
          damage: 17,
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
  /**
   * Its answer to a hero that bounces on it again and again: its bell hums, then
   * rings all that is over it away. Get down and aside, and hit it from there.
   */
  shrug: {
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
  },
}
