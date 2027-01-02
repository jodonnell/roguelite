import { cosOf, sinOf } from "@/src/sim/angles"
import { boxOf, overlaps } from "@/src/sim/body"
import type { Piece } from "@/src/sim/furniture/piece"
import { CELL } from "@/src/sim/grid"
import { hurtHero } from "@/src/sim/hurt"
import { draw } from "@/src/sim/random"
import { launch, type Shot, takeAway } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import { FOE_GRAVITY, type Foe, setMood, turnToHero } from "./foe"
import { WARNS } from "./tollcrabBeats"
import { CLAPS_AT, CLAW_REACH, clawsOf } from "./tollcrabClaws"
import { guestAttacks } from "./tollcrabGuest"
import { bonk, mindOf } from "./tollcrabMind"

export type Attack = Readonly<{
  windupSteps: number
  /** Its touch does no harm, not even in the strike. */
  isHarmless?: boolean
  windup?: (foe: Foe, run: Run) => void
  /** Does a step of the strike. Tells whether it is over. */
  strike: (foe: Foe, run: Run) => boolean
  /**
   * What it has set off goes on without it, and it harms nobody itself: so it is at rest
   * then, and not red. Tells whether that is over.
   */
  waits?: (foe: Foe, run: Run) => boolean
}>

/** What it claps at whoever won't budge: that is not to be stood through. */
const CLAP_HARM = 33
const CLAPS_FOR = 6
/** From the floor up to over its bell, where its claws meet. */
const CLAP_HIGH = 300
/** It shuffles up to who is farther off than this, before it stands and claps. */
const SHUFFLES_TO = 1.7 * CELL
const SHUFFLES_FOR = 24
const SHUFFLES = 9
const WAVE_SIZE = 62
const WAVE_SPEED = 11
const WAVE_HARM = 6
/** So long they last that a leap makes. */
const SPLASH_STEPS = 32
/** They swell for so long where it has come down, before they run. */
const SWELLS = 10
const SCUTTLE_SPEED = 20
const NIP_SPEED = 19
/** It gets going before it is that fast. */
const SETS_OFF = 6
const GATHERS = 1.2
/** So far it runs on behind a hero that it has missed. */
const RUNS_PAST = 2.5 * CELL
/** It hauls itself up so high, where a jump gets at it, and follows the hero. */
const HANGS_AT = 2.7 * CELL
const HANG_STEPS = 70
const HAUL_SPEED = 20
const FOLLOW_SPEED = 7
/** How far it swings to each side on its rope, in radians, and how long it takes there and back. */
const SWINGS = 0.8
const SWING_STEPS = 220
/** So much of that it swings: twice past the middle, where it lets go. */
const SWING_TURNS = 0.75
const SWING_HAUL = 26
const SKIDS = 14
const CLAPPER_SIZE = 58
/** It is out for so long, and as long on its way back. */
const CLAPPER_STEPS = 46
const CLAPPER_PAST = 2.5 * CELL
const CLAPPER_FARTHEST = 13 * CELL
const CHIPS = 5
const CHIPS_APART = 230
const CHIP_GRAVITY = 0.42
export const CHIP_FLIGHT = 74
const POUNCE_UP = 22
const POUNCE_SPEED = 17
/** Whoever is in a corner has room there. */
const LANDS_FROM_WALL = 4.5 * CELL
/** Its house is drawn so far aside, in radians, before it is let go. */
const DRAWN = 0.62
/** What hits at once is over at once, and it is no longer red. */
const AT_ONCE = 8

const gridOf = ({ rooms, at }: Run) => rooms[at].grid
const widthOf = (run: Run) => gridOf(run)[0].length * CELL

export const thud = (foe: Foe, run: Run) =>
  run.events.push({ type: "thud", x: foe.x, y: foe.y })

const begin = (foe: Foe, attack: string) => {
  foe.attack = attack
  setMood(foe, "windup")
}

/** Where it runs to is settled as it begins. */
const aimPast = (foe: Foe, run: Run) => {
  turnToHero(foe, run)
  mindOf(foe).goal = run.hero.x + foe.facing * RUNS_PAST
}

/**
 * Runs claw first to where it is bound. It gets its claw stuck in a wall, and reels from
 * that. Tells whether it is there.
 */
const runOn = (foe: Foe, run: Run, speed: number): boolean => {
  const wall = foe.facing > 0 ? widthOf(run) - CELL : CELL
  const toWall = (wall - foe.x) * foe.facing - CLAW_REACH
  if (toWall <= 0 || (foe.moodSteps > 2 && foe.hitWall)) {
    thud(foe, run)
    // Whoever it has run into was softer than the wall.
    if (mindOf(foe).hasHit) return true
    bonk(run, foe, "wall")
    return false
  }
  const left = (mindOf(foe).goal - foe.x) * foe.facing
  if (left <= 0) return true
  const most = Math.min(speed, SETS_OFF + Math.max(0, foe.moodSteps) * GATHERS)
  foe.vx = foe.facing * Math.min(most, Math.max(4, left / 5))
  return false
}

/** A wave runs along the floor each way. */
const sendWaves = (
  foe: Pick<Foe, "x" | "y" | "width">,
  run: Run,
  how: Readonly<{ lasts?: number; waits?: number }>,
) => {
  for (const way of [1, -1]) {
    launch(run, {
      look: "wave",
      size: WAVE_SIZE,
      damage: WAVE_HARM,
      gravity: 0,
      x: foe.x + (way * foe.width) / 2,
      y: foe.y,
      vx: way * WAVE_SPEED,
      vy: 0,
      ...how,
    })
  }
}

/** It lands with a wave each way. */
const comeDown = (
  foe: Foe,
  run: Run,
  how: Readonly<{ lasts?: number; waits?: number }>,
) => {
  thud(foe, run)
  sendWaves(foe, run, how)
}

/** Leaps to where the hero was as it began. Tells whether it is down again. */
const leapOn = (foe: Foe, run: Run): boolean => {
  if (foe.moodSteps === 1) {
    const steps = (2 * POUNCE_UP) / FOE_GRAVITY
    const least = LANDS_FROM_WALL
    const most = widthOf(run) - least
    const goal = Math.max(least, Math.min(most, run.hero.x))
    const speed = (goal - foe.x) / steps
    foe.vx = Math.max(-POUNCE_SPEED, Math.min(POUNCE_SPEED, speed))
    foe.vy = -POUNCE_UP
    return false
  }
  if (foe.isGrounded) {
    comeDown(foe, run, { lasts: SPLASH_STEPS, waits: SWELLS })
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
    damage: WAVE_HARM,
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

/** Throws it, and then it has nothing to do but to catch it. */
const throwOne: Attack["strike"] = (foe, run) => {
  throwClapper(foe, run)
  setMood(foe, "rest")
  return false
}

/** Looks after its clapper, and says how that is back, once it is. */
const catchClapper = (foe: Foe, run: Run): "caught" | "struck" | null => {
  const thrown = run.shots.find(isClapper)
  if (!thrown) {
    // Somebody has it, and that isn't the crab.
    bonk(run, foe, "robbed")
    return null
  }
  const isOnWayBack = thrown.vx * foe.facing < 0
  if (!isOnWayBack || !isAtCrab(foe, thrown)) return null
  takeAway(run, thrown)
  // It has hit somebody on its way, and is no longer that fast.
  const isStruck = thrown.isFriendly && !mindOf(foe).hasHit
  return isStruck ? "struck" : "caught"
}

/** Where its rope is tied, and how long it is from there to its feet. */
const ropeOf = (foe: Foe, run: Run) => ({
  hook: widthOf(run) / 2,
  long: foe.homeY - CELL,
})

/** Goes to where a rope that is turned so far has it, no faster than that. */
const hangAt = (foe: Foe, run: Run, turn: number, most: number) => {
  const { hook, long } = ropeOf(foe, run)
  const x = hook + sinOf(turn) * long - foe.x
  const y = CELL + cosOf(turn) * long - foe.y
  const part = Math.min(1, most / (Math.hypot(x, y) || 1))
  foe.vx = x * part
  foe.vy = y * part - FOE_GRAVITY
}

export const houseIn = ({ rooms, at }: Run): Piece | undefined =>
  rooms[at].pieces.find(({ kind }) => kind === "ownHouse")

/** All that the boss can do. Each has a warning of its own, and an answer. */
export const ATTACKS: Readonly<Record<string, Attack>> = {
  /** Heaves its bell up high, and slams it down: a wave runs along the floor each way. Jump. */
  toll: {
    windupSteps: WARNS.toll,
    strike(foe, run) {
      if (foe.moodSteps === 1) {
        sendWaves(foe, run, {})
        thud(foe, run)
      }
      return foe.moodSteps > AT_ONCE
    },
  },
  /**
   * Shuffles up to whoever has rung its bell to the top, opens its claws wide, and claps.
   * Be gone: then it only hits its own bell, and reels.
   */
  clap: {
    windupSteps: WARNS.clap,
    isHarmless: true,
    windup(foe, run) {
      turnToHero(foe, run)
      const far = Math.abs(run.hero.x - foe.x) - SHUFFLES_TO
      if (foe.moodSteps > SHUFFLES_FOR || far <= 0) return
      foe.vx = foe.facing * Math.min(SHUFFLES, far)
    },
    strike(foe, run) {
      const mind = mindOf(foe)
      if (foe.moodSteps === 1) {
        thud(foe, run)
        for (const way of [1, -1]) {
          launch(run, {
            look: "wave",
            size: WAVE_SIZE,
            damage: CLAP_HARM,
            gravity: 0,
            x: foe.x - way * CLAPS_AT,
            y: foe.y,
            vx: way * WAVE_SPEED,
            vy: 0,
            lasts: Math.round(CLAPS_AT / WAVE_SPEED),
          })
        }
      }
      const hero = boxOf(run.hero)
      const isCaught =
        Math.abs(run.hero.x - foe.x) < CLAPS_AT &&
        hero.bottom > foe.y - CLAP_HIGH
      // It is the floor that shakes, so nobody is safe for being close to the crab.
      const wave = run.shots.find(({ look }) => look === "wave")
      if (foe.moodSteps <= CLAPS_FOR && isCaught && wave) {
        // Whoever stands in it, and was only just hit, hasn't got away from it.
        if (run.hero.safeSteps > 0) mind.hasHit = true
        hurtHero(run, CLAP_HARM, foe.x, { shot: wave })
      }
      if (foe.moodSteps <= AT_ONCE) return false
      if (mind.hasHit) return true
      bonk(run, foe, "bell")
      return false
    },
  },
  /**
   * Gallops at the hero, and past. Roll through, or jump. With a wall behind the hero it
   * gets its claw stuck in that.
   */
  scuttle: {
    windupSteps: WARNS.scuttle,
    windup: aimPast,
    strike: (foe, run) => runOn(foe, run, SCUTTLE_SPEED),
  },
  /**
   * Throws splinters of its bell high up. They come down, and break. Stand between two, or
   * strike one back at it.
   */
  peal: {
    windupSteps: WARNS.peal,
    isHarmless: true,
    strike(foe, run) {
      if (foe.moodSteps > 1) return foe.moodSteps > AT_ONCE
      const y = foe.y - foe.height
      const down = run.hero.y - run.hero.height / 2 - y
      for (let i = 0; i < CHIPS; i += 1) {
        const apart = (i - (CHIPS - 1) / 2) * CHIPS_APART
        const aside = apart + draw(run, 60) - 30
        launch(run, {
          look: "chip",
          size: 36,
          damage: 10,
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
    windupSteps: WARNS.clapper,
    isHarmless: true,
    windup: turnToHero,
    strike: throwOne,
    waits(foe, run) {
      const flight = catchClapper(foe, run)
      // Once it has cracked, it knows that one, and throws it again.
      if (flight === "struck" && foe.cracks > 0) begin(foe, "clapperAgain")
      else if (flight === "struck") bonk(run, foe, "clapper")
      return flight === "caught"
    },
  },
  /** Takes aim again before that, or no hero could swing again in time. */
  clapperAgain: {
    windupSteps: WARNS.clapperAgain,
    isHarmless: true,
    windup: turnToHero,
    strike: throwOne,
    waits(foe, run) {
      const flight = catchClapper(foe, run)
      if (flight === "struck") bonk(run, foe, "clapper")
      return flight === "caught"
    },
  },
  /**
   * Hauls itself to one end of the hall by its rope, and swings all through it. Jump over
   * it, or run under it where it is high.
   */
  swing: {
    windupSteps: WARNS.swing,
    windup(foe, run) {
      const mind = mindOf(foe)
      if (foe.moodSteps === 1) {
        mind.hook = ropeOf(foe, run).hook
        mind.goal = foe.x < mind.hook ? -1 : 1
        foe.facing = mind.goal > 0 ? -1 : 1
      }
      hangAt(foe, run, mind.goal * SWINGS, SWING_HAUL)
    },
    strike(foe, run) {
      const turns = foe.moodSteps / SWING_STEPS
      if (turns >= SWING_TURNS) {
        // It lets go, and skids to a stop.
        foe.vx *= 0.8
        return foe.moodSteps > SWING_TURNS * SWING_STEPS + SKIDS
      }
      const turn = mindOf(foe).goal * SWINGS * cosOf(turns * 2 * Math.PI)
      hangAt(foe, run, turn, Infinity)
      foe.facing = foe.vx < 0 ? -1 : 1
      return false
    },
  },
  /** Hauls itself up by its rope, and hangs over the hero. A jump gets at it there. */
  hang: {
    windupSteps: WARNS.hang,
    isHarmless: true,
    strike(foe) {
      setMood(foe, "rest")
      return false
    },
    waits(foe, { hero }) {
      const rise = foe.homeY - HANGS_AT - foe.y
      foe.vy = Math.max(-HAUL_SPEED, Math.min(HAUL_SPEED, rise / 6))
      foe.vy -= FOE_GRAVITY
      const aside = (hero.x - foe.x) / 8
      foe.vx = Math.max(-FOLLOW_SPEED, Math.min(FOLLOW_SPEED, aside))
      if (foe.moodSteps > HANG_STEPS) begin(foe, "drop")
      return false
    },
  },
  /**
   * It moves no more: then it lets go, with a wave each way. Get out from under it, and
   * jump.
   */
  drop: {
    windupSteps: WARNS.drop,
    windup(foe) {
      foe.vy = -FOE_GRAVITY
    },
    strike(foe, run) {
      foe.vx = 0
      if (foe.moodSteps < 2 || !foe.isGrounded) return false
      comeDown(foe, run, {})
      return true
    },
  },
  /** Out of its house, it darts at the hero with a claw out. Roll through, or jump. */
  nip: {
    windupSteps: WARNS.nip,
    windup: aimPast,
    strike(foe, run) {
      if (runOn(foe, run, NIP_SPEED)) begin(foe, "nipAgain")
      return false
    },
  },
  /** And it turns round, and does it again. */
  nipAgain: {
    windupSteps: WARNS.nipAgain,
    windup: aimPast,
    strike: (foe, run) => runOn(foe, run, NIP_SPEED),
  },
  /** Leaps at where the hero is, with a short wave each way. Go under it, and jump. */
  pounce: {
    windupSteps: WARNS.pounce,
    windup: turnToHero,
    strike(foe, run) {
      if (leapOn(foe, run)) begin(foe, "pounceAgain")
      return false
    },
  },
  /** And once more, from where it has come down. */
  pounceAgain: {
    windupSteps: WARNS.pounceAgain,
    windup: turnToHero,
    strike: leapOn,
  },
  /**
   * Draws its own house aside by the rope, and lets it go: it swings through the room
   * until it is tired. Get out of its way, or send it back.
   */
  pull: {
    windupSteps: WARNS.pull,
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
      return foe.moodSteps > AT_ONCE
    },
  },
  // These it only does if it has thought of them.
  ...guestAttacks({ sendWaves, begin }),
}
