import { type Box, boxOf, overlaps } from "@/src/sim/body"
import type { Piece } from "@/src/sim/furniture/piece"
import { CELL } from "@/src/sim/grid"
import { draw } from "@/src/sim/random"
import { launch, type Shot } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { FOE_GRAVITY, type Foe, setMood, turnToHero } from "./foe"
import { CLAW_REACH, clawsOf } from "./tollcrabClaws"
import { guestAttacks } from "./tollcrabGuest"
import { bonk, mindOf } from "./tollcrabMind"

export type Attack = Readonly<{
  windupSteps: number
  /** So long it is open, once the hero has earned that. */
  restSteps: number
  /** It hangs in the air during the wind-up. */
  hangs?: boolean
  /**
   * What is under its bell can be hit in the wind-up: so many blows, and it falls.
   * It holds on for one more after it has cracked.
   */
  bears?: number
  /** Its touch does no harm, not even in the strike. */
  isHarmless?: boolean
  windup?: (foe: Foe, run: Run) => void
  /** Does a step of the strike. Tells whether it is over, and it is shut again. */
  strike: (foe: Foe, run: Run) => boolean
}>

const WAVE_SIZE = 62
const WAVE_SPEED = 12
/** So long they last that a leap makes. */
const SPLASH_STEPS = 26
const SCUTTLE_SPEED = 20
const REBOUND_SPEED = 18
/** So far it runs on behind a hero that it has missed, and comes back from a wall. */
const RUNS_PAST = 2.5 * CELL
const REBOUNDS = 11 * CELL
/** It hauls itself up so high, follows the hero for so long, and no faster. */
const HANGS_AT = 4.7 * CELL
const HANG_STEPS = 85
const HAUL_SPEED = 20
const FOLLOW_SPEED = 8
const CLAPPER_SIZE = 58
/** It is out for so long, and as long on its way back. */
const CLAPPER_STEPS = 42
const CLAPPER_PAST = 2.5 * CELL
const CLAPPER_FARTHEST = 13 * CELL
const CHIPS = 7
const CHIP_GRAVITY = 0.42
const CHIP_FLIGHT = 74
const NIP_SPEED = 19
const NIP_STEPS = 24
const POUNCE_UP = 19
const POUNCE_SPEED = 17
/** Its house is drawn so far aside, in radians, before it is let go. */
const DRAWN = 0.62

const gridOf = ({ rooms, at }: Run) => rooms[at].grid
const widthOf = (run: Run) => gridOf(run)[0].length * CELL

export const thud = (foe: Foe, run: Run) =>
  run.events.push({ type: "thud", x: foe.x, y: foe.y })

const begin = (foe: Foe, attack: string) => {
  foe.attack = attack
  setMood(foe, "windup")
}

/** Takes away what is left of its own bell under it. Tells whether there was any. */
const treadOnShard = (run: Run, box: Box): boolean => {
  const shard = run.shots.find(
    (shot) =>
      shot.look === "shard" && !shot.isFriendly && overlaps(box, boxOf(shot)),
  )
  if (!shard) return false
  run.shots = run.shots.filter((shot) => shot !== shard)
  const { x, y, look } = shard
  run.events.push({ type: "burst", x, y, shot: look })
  return true
}

/**
 * Runs claw first to where it is bound. It trips over shards, and a wall that it
 * runs into catches its claw. Tells what became of it.
 */
const runOn = (foe: Foe, run: Run, speed: number) => {
  if (treadOnShard(run, boxOf(foe))) {
    bonk(run, foe, "shard", "trip")
    return "tripped"
  }
  const wall = foe.facing > 0 ? widthOf(run) - CELL : CELL
  const toWall = (wall - foe.x) * foe.facing - CLAW_REACH
  if (toWall <= 0 || (foe.moodSteps > 2 && foe.hitWall)) return "wall"
  const left = (mindOf(foe).goal - foe.x) * foe.facing
  if (left <= 0) return "there"
  foe.vx = foe.facing * Math.min(speed, Math.max(4, left / 5))
  return "runs"
}

/** A wave runs along the floor each way. */
const sendWaves = (
  foe: Pick<Foe, "x" | "y" | "width">,
  run: Run,
  how: Readonly<{ bounces?: number; lasts?: number }>,
) => {
  for (const way of [1, -1]) {
    launch(run, {
      look: "wave",
      size: WAVE_SIZE,
      damage: 17,
      gravity: 0,
      x: foe.x + (way * foe.width) / 2,
      y: foe.y,
      vx: way * WAVE_SPEED,
      vy: 0,
      ...how,
    })
  }
}

/** Tells whether it is through with a run at the hero. */
const nipOn = (foe: Foe): boolean => {
  foe.vx = foe.facing * NIP_SPEED
  return foe.moodSteps > NIP_STEPS || foe.hitWall
}

/** Leaps to where the hero was as it began. Tells whether it is down again. */
const leapOn = (foe: Foe, run: Run): boolean => {
  if (foe.moodSteps === 1) {
    const steps = (2 * POUNCE_UP) / FOE_GRAVITY
    const speed = (run.hero.x - foe.x) / steps
    foe.vx = Math.max(-POUNCE_SPEED, Math.min(POUNCE_SPEED, speed))
    foe.vy = -POUNCE_UP
    return false
  }
  if (foe.isGrounded) {
    thud(foe, run)
    sendWaves(foe, run, { lasts: SPLASH_STEPS })
  }
  return foe.isGrounded
}

const isClapper = ({ look }: Shot) => look === "clapper"

/** Throws the clapper at the hero. It comes back. */
const throwClapper = (foe: Foe, run: Run) => {
  turnToHero(foe, run)
  const { x, facing } = foe
  const wall = facing > 0 ? widthOf(run) - CELL : CELL
  const far = Math.min(
    Math.abs(run.hero.x - x) + CLAPPER_PAST,
    Math.abs(wall - x) - CLAPPER_SIZE,
    CLAPPER_FARTHEST,
  )
  const speed = (2 * far) / CLAPPER_STEPS
  launch(run, {
    look: "clapper",
    size: CLAPPER_SIZE,
    damage: 17,
    gravity: 0,
    x,
    y: foe.y - 22,
    vx: facing * speed,
    vy: 0,
    drift: (-facing * speed) / CLAPPER_STEPS,
    lasts: 2 * CLAPPER_STEPS + 20,
    goesOn: true,
  })
}

const isAtCrab = (foe: Foe, shot: Shot) => {
  const { left, right, top, bottom } = boxOf(shot)
  // It moves on before it hits, so look a little ahead.
  const ahead = {
    left: left + Math.min(0, 2 * shot.vx),
    right: right + Math.max(0, 2 * shot.vx),
    top,
    bottom,
  }
  return [boxOf(foe), ...clawsOf(foe).map(({ box }) => box)].some((box) =>
    overlaps(box, ahead),
  )
}

/** Throws its clapper, and says how that is back, once it is. */
const catchClapper = (foe: Foe, run: Run): "caught" | "struck" | null => {
  if (foe.moodSteps === 1) {
    throwClapper(foe, run)
    return null
  }
  const thrown = run.shots.find(isClapper)
  if (!thrown) {
    // Somebody has it, and that isn't the crab.
    bonk(run, foe, "robbed")
    return null
  }
  const isOnWayBack = thrown.vx * foe.facing < 0
  if (!isOnWayBack || !isAtCrab(foe, thrown)) return null
  run.shots = run.shots.filter((shot) => shot !== thrown)
  return thrown.isFriendly ? "struck" : "caught"
}

export const houseIn = ({ rooms, at }: Run): Piece | undefined =>
  rooms[at].pieces.find(({ kind }) => kind === "ownHouse")

/**
 * All that the boss can do. Each has a warning of its own, and an answer. Its bell is
 * shut after it, but for who has found that answer.
 */
export const ATTACKS: Readonly<Record<string, Attack>> = {
  /**
   * Heaves its bell up high, and then down: a wave runs along the floor each way.
   * Jump. Or dare to go under it, and hit the crab until it lets the bell fall on
   * its own head.
   */
  toll: {
    windupSteps: 62,
    restSteps: 46,
    bears: 3,
    strike(foe, run) {
      if (foe.moodSteps > 1) return foe.moodSteps > 14
      // Once it has cracked, the walls send them back.
      sendWaves(foe, run, { bounces: Math.min(1, foe.cracks) })
      thud(foe, run)
      return false
    },
  },
  /**
   * Runs at the hero, and past. It gets a claw stuck in the wall, if that is what is
   * behind the hero. Stand there, and jump over it. Once it has cracked, it
   * always comes back.
   */
  scuttle: {
    windupSteps: 38,
    restSteps: 52,
    windup(foe, run) {
      turnToHero(foe, run)
      mindOf(foe).goal = run.hero.x + foe.facing * RUNS_PAST
    },
    strike(foe, run) {
      const state = runOn(foe, run, SCUTTLE_SPEED)
      if (state === "wall") {
        thud(foe, run)
        if (foe.cracks === 0) bonk(run, foe, "wall")
      }
      if (foe.mood !== "strike" || state === "runs") return false
      if (foe.cracks === 0) return true
      mindOf(foe).isDizzy = state === "wall"
      begin(foe, "rebound")
      return false
    },
  },
  /** It turns round, and runs back. Jump again: off a wall it is dizzy once it stops. */
  rebound: {
    windupSteps: 26,
    restSteps: 52,
    windup(foe, run) {
      if (foe.moodSteps > 1) return
      const mind = mindOf(foe)
      if (mind.isDizzy) foe.facing = foe.x < widthOf(run) / 2 ? 1 : -1
      else turnToHero(foe, run)
      mind.goal = foe.x + foe.facing * REBOUNDS
    },
    strike(foe, run) {
      const state = runOn(foe, run, REBOUND_SPEED)
      if (state !== "there" && state !== "wall") return false
      if (!mindOf(foe).isDizzy && state === "there") return true
      bonk(run, foe, "wall")
      return false
    },
  },
  /**
   * Throws chips of its bell high up. They stay in the floor for a while. Clear them
   * away with a blow, or leave them there for it to trip over.
   */
  peal: {
    windupSteps: 38,
    restSteps: 0,
    isHarmless: true,
    strike(foe, run) {
      if (foe.moodSteps > 1) return foe.moodSteps > 24
      const y = foe.y - foe.height
      const down = run.hero.y - run.hero.height / 2 - y
      for (let i = 0; i < CHIPS; i += 1) {
        const aside = (i - (CHIPS - 1) / 2) * 180 + draw(run, 60) - 30
        launch(run, {
          look: "chip",
          size: 36,
          damage: 15,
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
   * Throws its clapper along the floor, and it comes back. Jump it twice, or hit it
   * back: that rings the bell with the crab in it.
   */
  clapper: {
    windupSteps: 40,
    restSteps: 46,
    isHarmless: true,
    windup: turnToHero,
    strike(foe, run) {
      const flight = catchClapper(foe, run)
      if (flight !== "struck") return flight === "caught"
      // Once it has cracked, it knows that one, and catches it.
      if (foe.cracks > 0) begin(foe, "clapperAgain")
      else bonk(run, foe, "clapper")
      return false
    },
  },
  /**
   * Throws what was hit back at it once more. It takes aim again before that, or no
   * hero could swing again in time.
   */
  clapperAgain: {
    windupSteps: 30,
    restSteps: 46,
    isHarmless: true,
    windup: turnToHero,
    strike(foe, run) {
      const flight = catchClapper(foe, run)
      if (flight === "struck") bonk(run, foe, "clapper")
      return flight === "caught"
    },
  },
  /**
   * Hauls itself up by its own rope, as a bell should hang, and swings along over the
   * hero. Its bell is open below: who gets at it from there brings it down.
   */
  hang: {
    windupSteps: 44,
    restSteps: 46,
    bears: 3,
    isHarmless: true,
    strike(foe, { hero }) {
      const rise = foe.homeY - HANGS_AT - foe.y
      foe.vy = Math.max(-HAUL_SPEED, Math.min(HAUL_SPEED, rise / 6))
      foe.vy -= FOE_GRAVITY
      const aside = (hero.x - foe.x) / 8
      foe.vx = Math.max(-FOLLOW_SPEED, Math.min(FOLLOW_SPEED, aside))
      if (foe.moodSteps > HANG_STEPS) begin(foe, "drop")
      return false
    },
  },
  /** Its rope creaks, and it moves no more: then it lets go, with a wave each way.
   * Get out from under it, and jump. Or have it come down on what lies there. */
  drop: {
    windupSteps: 34,
    restSteps: 46,
    hangs: true,
    bears: 3,
    strike(foe, run) {
      foe.vx = 0
      if (foe.moodSteps < 2 || !foe.isGrounded) return false
      thud(foe, run)
      if (treadOnShard(run, boxOf(foe))) bonk(run, foe, "shard", "trip")
      else sendWaves(foe, run, {})
      return foe.mood === "strike"
    },
  },
  /** Out of its house, it runs at the hero with a claw out. Jump, or get away. */
  nip: {
    windupSteps: 30,
    restSteps: 0,
    windup: turnToHero,
    strike(foe) {
      if (nipOn(foe)) begin(foe, "nipAgain")
      return false
    },
  },
  /** And it turns round, and does it again. */
  nipAgain: {
    windupSteps: 22,
    restSteps: 14,
    windup: turnToHero,
    strike(foe) {
      if (nipOn(foe)) setMood(foe, "rest")
      return false
    },
  },
  /** Leaps at where the hero is, with a short wave each way. Go under it, and jump. */
  pounce: {
    windupSteps: 36,
    restSteps: 0,
    windup: turnToHero,
    strike(foe, run) {
      if (leapOn(foe, run)) begin(foe, "pounceAgain")
      return false
    },
  },
  /** And once more, from where it has come down. */
  pounceAgain: {
    windupSteps: 24,
    restSteps: 18,
    windup: turnToHero,
    strike(foe, run) {
      if (leapOn(foe, run)) setMood(foe, "rest")
      return false
    },
  },
  /**
   * Draws its own house aside by the rope, and lets it go: it swings through the room
   * until it is tired. Get out of its way, or send it back.
   */
  pull: {
    windupSteps: 56,
    restSteps: 1,
    isHarmless: true,
    windup(foe, run) {
      turnToHero(foe, run)
      const house = houseIn(run)
      if (!house) return
      if (foe.moodSteps === 1) {
        // Away from the hero, so that there is time to see it come.
        mindOf(foe).goal = run.hero.x < house.homeX ? -1 : 1
        Object.assign(house, { state: "drawn", steps: 0, spin: 0 })
      }
      const goal = mindOf(foe).goal * DRAWN
      house.turn += (goal - house.turn) / 12
    },
    strike(foe, run) {
      const house = houseIn(run)
      if (house?.state === "drawn") {
        Object.assign(house, { state: "swings", steps: 0 })
      }
      if (foe.moodSteps > 10) setMood(foe, "rest")
      return false
    },
  },
  // These it only does if it has thought of them.
  ...guestAttacks({ sendWaves, begin }),
}
