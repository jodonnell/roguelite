import { clamp } from "@/src/sim/between"
import { boxOf, overlaps } from "@/src/sim/body"
import type { BlowKind } from "@/src/sim/heroes/knacks/knack"
import { launch } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import {
  counterOf,
  fallOut,
  furyOf,
  gather,
  goTo,
  hasHit,
  HEALTH,
  inRoom,
  isAtFeet,
  isHarmless,
  isRoused,
  isTugged,
  lieFlat,
  openingIn,
  otherOf,
  paceOf,
  playDuet,
  sneeze,
  settle,
  shake,
  sound,
  SWELLS,
  thud,
  softness,
  stepsOf,
  type Turn,
} from "./duet"
import { ROPE_TURNS } from "./duetRope"
import { umbrella } from "./duetUmbrella"
import { CELL } from "@/src/sim/grid"
import {
  type Foe,
  type FoeKind,
  type Part,
  setMood,
  turnToHero,
  wayToHero,
} from "./foe"

const WIDTH = 178
const HEIGHT = 156
/** With his hat first he is so low that he can be jumped over. */
const CHARGING = 130
const REARS = 40
const LUNGES = 5
/** So much taller he gets by all the air that he can draw, or by pulling himself up. */
const BIGGEST = 74
/** And so flat he presses himself before he throws himself on somebody. */
const FLATTEST = 92
const STRETCHES = 54
/** He grows and shrinks from here to there in a wind-up, as a part of it. */
const SWELLS_FROM = 0.15
const SWELLS_TO = 0.7

/** He hiccups so long before every blow. After it there is no way back. */
export const HICCUP_STEPS = 14

const WADDLE_SPEED = 3.6
const CELL_AHEAD = 60
/** He keeps coming, until the hero is right before him. */
const NEAREST = 170
const FARTHEST = 230

const BARGE_WINDUP = 72
const BARGE_SPEED = 19
/** For the end of a wind-up he no longer turns: it is seen where he will go. */
const AIMED_STEPS = 22

/** He runs so far past the hero before he can stop, so that he is soon got at again. */
const PAST = 4.5 * CELL

const PUFFS = 3
export const PUFFS_APART = 26
const PUFF_SPEED = 6.4
/** Once they are weakened, he has more to cough up. */
const ROUSED = { puffs: 4, apart: PUFFS_APART, speed: 7.2 }

const PUMPS = 3
/** So long that whoever was hit by one is on its feet again, and can jump the next. */
export const PUMPS_APART = 92

/** How low he squats with her on his back. */
const SQUAT = 102
const SQUATS_AT = 20
const SQUATS_FOR = 26

/** With her pipe under him he is so high. */
const ON_PIPE = 226
const CLIMBS_AT = 18
const HOPS = 3
const HOP_WAIT = 12
const HOP_SPEED = 25
const HOP_ACROSS = 10
const HOP_STEPS = 44

/** He swells and squats for so long, and is up there for so long. */
const FLOP_WINDUP = 66
const FLOP_STEPS = 41
/** He still turns to the hero for so long, and then it is seen where he comes down. */
export const FLOP_AIMS = 12

/** He flops from no farther than this, and doesn't walk after anybody for longer. */
const FLOP_FROM = 560
const FLOP_PATIENCE = 70
const FLOP_WALK = 9
/** So far towards her he comes down, and still on who is beside her. */
const FLOP_ASIDE = 50
/** He needn't come down right in the middle of her to hit her. */
const FLOP_GRAZES = 24

/** Pumps wind through her, and out at the floor on both sides of the two. */
const pump = (foe: Foe, run: Run) => {
  const other = otherOf(foe, run)
  const boxes = [boxOf(foe), ...(other ? [boxOf(other)] : [])]
  const left = Math.min(...boxes.map((box) => box.left))
  const right = Math.max(...boxes.map((box) => box.right))
  sound(run, -1, { x: left, y: foe.y }, "groan", SWELLS)
  sound(run, 1, { x: right, y: foe.y }, "groan", SWELLS)
  run.events.push({ type: "pump", x: other?.x ?? foe.x, y: foe.y - HEIGHT })
}

/** He is full of air, so that whoever comes down on him squeezes it out. */
const SWOLLEN = ["barge", "puffs", "chord", "skylark", "rope"]
const isAnswer = (foe: Foe, kind: BlowKind): boolean => {
  const { attack, mood, isGrounded, aimX, aimY } = foe
  // Once he has come down beside whoever he was after.
  const hasHopped = aimX > 0 || aimY < 0
  if (attack === "pogo")
    return mood === "strike" && isGrounded && hasHopped && !hasHit(foe)
  return kind === "plunge" && mood === "strike" && SWOLLEN.includes(attack)
}
/** From here on in a wind-up he draws breath, with all that is in it. */
const INHALES_FROM = 16
const inhales = (foe: Foe, run: Run): boolean => {
  const { attack, mood, moodSteps } = foe
  const isDrawing = mood === "windup" && moodSteps >= INHALES_FROM
  if (!isDrawing || !["puffs", "chord"].includes(attack)) return false
  sneeze(foe, run)
  return true
}

const TURNS: Readonly<Record<string, Turn>> = {
  ...ROPE_TURNS,
  umbrella: umbrella.huffkin,
  /**
   * Runs past the hero, or into her. Jump over him, then hit him. Later on he takes
   * aim once more from there: `aimX` tells that he has, and `aimY` how far he runs. He
   * runs over whatever she has in the floor. Whoever comes down on him stops him.
   */
  barge: {
    windupSteps: BARGE_WINDUP,
    restSteps: 76,
    slides: true,
    windup(foe, run) {
      settle(foe)
      if (foe.moodSteps < BARGE_WINDUP * paceOf(foe) - AIMED_STEPS)
        turnToHero(foe, run)
    },
    strike(foe, run) {
      settle(foe)
      if (foe.moodSteps === 1) foe.aimY = run.hero.x + foe.facing * PAST
      const other = otherOf(foe, run)
      const isAhead = !!other && (other.x - foe.x) * foe.facing > 0
      // Nobody is safe right behind her: she lets him by.
      const isHeroAhead = (run.hero.x - foe.x) * foe.facing > 0
      const letsBy = !!other && isHeroAhead && isAtFeet(other, run)
      if (other && isAhead && !letsBy && overlaps(boxOf(foe), boxOf(other))) {
        thud(foe, run, other.x)
        // Who was hit has softened it.
        if (hasHit(foe)) {
          foe.aimX = 0
          return true
        }
        if (fallOut(foe, run)) {
          foe.aimX = 0
          return false
        }
      }
      run.shots = run.shots.filter(
        (shot) =>
          shot.isFriendly ||
          shot.look !== "quaver" ||
          !overlaps(boxOf(foe), boxOf(shot)),
      )
      const isPast = (foe.x - foe.aimY) * foe.facing > 0
      const isAtWall = foe.moodSteps > 2 && foe.hitWall
      if (isPast || isAtWall) {
        if (isAtWall) {
          foe.vx = 0
          thud(foe, run)
        }
        foe.aimX = isRoused(foe, run) && foe.aimX === 0 ? 1 : 0
        if (foe.aimX === 0) return true
        setMood(foe, "windup")
        return false
      }
      foe.vx = foe.facing * BARGE_SPEED
      return false
    },
  },
  /**
   * Throws himself belly first on who stays at her feet, or at his. Step aside as he
   * is up there, and he lands on her, or flat on the floor. `aimY` is where.
   */
  flop: {
    windupSteps: FLOP_WINDUP,
    restSteps: 76,
    approach(foe, run) {
      settle(foe)
      turnToHero(foe, run)
      goTo(foe, run.hero.x, FLOP_WALK)
      const isNear = Math.abs(run.hero.x - foe.x) < FLOP_FROM
      return isNear || foe.moodSteps > FLOP_PATIENCE
    },
    windup(foe, run) {
      settle(foe)
      turnToHero(foe, run)
    },
    strike(foe, run) {
      const other = otherOf(foe, run)
      const isOff = foe.moodSteps === 1
      if (isOff) foe.vy = -HOP_SPEED
      else settle(foe)
      if (foe.moodSteps <= FLOP_AIMS) {
        const aside = other ? other.x - run.hero.x : 0
        foe.aimY = inRoom(run.hero.x + clamp(aside, -FLOP_ASIDE, FLOP_ASIDE))
        foe.vx = (foe.aimY - foe.x) / (FLOP_STEPS - foe.moodSteps + 1)
      }
      if (isOff) return false
      if (!foe.isGrounded) return false
      foe.vx = 0
      foe.aimY = 0
      thud(foe, run)
      if (hasHit(foe)) return true
      const apart = other ? Math.abs(other.x - foe.x) : Infinity
      const isOnHer =
        apart < (foe.width + (other?.width ?? 0)) / 2 + FLOP_GRAZES
      if (!isOnHer || !fallOut(foe, run)) lieFlat(foe, run)
      return false
    },
  },
  /**
   * Coughs up balls of dust. Struck back, one chokes him. If it gets to her, from
   * whoever, the two quarrel. Whoever comes down on him from above stops him.
   */
  puffs: {
    windupSteps: 72,
    restSteps: 70,
    strike(foe, run) {
      settle(foe)
      foe.vx = 0
      turnToHero(foe, run)
      const { moodSteps, facing } = foe
      const { puffs, apart, speed } = isRoused(foe, run)
        ? ROUSED
        : { puffs: PUFFS, apart: PUFFS_APART, speed: PUFF_SPEED }
      if (moodSteps % apart === 1 && moodSteps < puffs * apart) {
        const { x, y, distance } = wayToHero(foe, run)
        launch(run, {
          look: "puff",
          size: 52,
          damage: 10,
          gravity: 0,
          x: foe.x + facing * (WIDTH / 2),
          y: foe.y - HEIGHT / 2 + 26,
          vx: (x / (distance || 1)) * speed,
          vy: (y / (distance || 1)) * speed,
        })
      }
      return moodSteps > puffs * apart
    },
  },
  /** Pumps her three times. Jump each wave as it comes. */
  chord: {
    windupSteps: 60,
    restSteps: 84,
    approach: gather,
    strike(foe, run) {
      settle(foe)
      const { moodSteps } = foe
      const isDue = moodSteps % PUMPS_APART === 1
      if (isDue && moodSteps < PUMPS * PUMPS_APART) pump(foe, run)
      if (moodSteps < (PUMPS - 1) * PUMPS_APART + 14) return false
      const other = otherOf(foe, run)
      // She has breath left, and he has not.
      if (other) {
        other.attack = "ready"
        setMood(other, "idle")
      }
      return true
    },
  },
  /** Shoots her up to the ceiling, and has no wind left. */
  skylark: {
    windupSteps: 54,
    restSteps: 84,
    approach: gather,
    strike: ({ moodSteps }) => moodSteps > 3,
  },
  /** Hops about on what is left of her. Run under him. */
  pogo: {
    windupSteps: 62,
    restSteps: 80,
    strike(foe, run) {
      if (foe.moodSteps === 1) Object.assign(foe, { aimX: 0, aimY: 0 })
      settle(foe)
      if (!foe.isGrounded) return false
      // `aimX` counts his hops, and `aimY` for how long he has stood.
      if (foe.aimY < 0) {
        foe.aimX += 1
        foe.aimY = 0
        if (foe.aimX < HOPS) thud(foe, run)
        else {
          foe.aimX = 0
          // Only the last one, or its wave would come together with the next hop.
          shake(foe, run, foe.x)
          return true
        }
      }
      foe.vx = 0
      foe.aimY += 1
      turnToHero(foe, run)
      if (foe.aimY < HOP_WAIT) return false
      foe.aimY = -1
      foe.vy = -HOP_SPEED
      foe.vx = clamp(wayToHero(foe, run).x / HOP_STEPS, -HOP_ACROSS, HOP_ACROSS)
      return false
    },
  },
}

/** How high he is now: he swells, he can be pressed flat, and climb on things. */
const heightNow = (foe: Foe): number => {
  const { mood, attack, moodSteps, vy } = foe
  const isWindup = mood === "windup"
  const part = isWindup ? moodSteps / (stepsOf(foe, TURNS) || 1) : 0
  const grown = clamp((part - SWELLS_FROM) / (SWELLS_TO - SWELLS_FROM), 0, 1)
  switch (attack) {
    case "skylark":
      return isWindup
        ? HEIGHT -
            (HEIGHT - SQUAT) * clamp((moodSteps - SQUATS_AT) / SQUATS_FOR, 0, 1)
        : HEIGHT
    case "puffs":
    case "chord":
      return HEIGHT + BIGGEST * grown
    case "flop":
      // On his way up he is drawn out, and hurts nobody.
      return mood === "strike" && vy < -CELL / 5
        ? HEIGHT + STRETCHES
        : HEIGHT - (HEIGHT - FLATTEST) * grown
    case "barge":
      // He rears up before he runs, and is down again a few steps later.
      return mood === "strike" && moodSteps > LUNGES
        ? CHARGING
        : HEIGHT + REARS * (isWindup ? grown : mood === "strike" ? 1 : 0)
    case "pogo":
      return mood === "strike" || (isWindup && moodSteps > CLIMBS_AT)
        ? ON_PIPE
        : HEIGHT
  }
  return HEIGHT
}

/** For how many steps what he does now still lasts, if that is known. */
export const stepsLeft = (foe: Foe): number =>
  stepsOf(foe, TURNS) - foe.moodSteps

/** Whether his hat jumps now. Each of his blows comes just as long after it. */
const isHiccup = (foe: Foe): boolean => {
  const { mood, attack, moodSteps } = foe
  // Under his umbrella he is at ease, as the blows are hers.
  if (attack === "umbrella") return false
  if (mood === "windup") return Math.ceil(stepsLeft(foe)) === HICCUP_STEPS
  const isPumping = mood === "strike" && attack === "chord"
  const toNext = PUMPS_APART - (moodSteps % PUMPS_APART)
  const isLast = moodSteps > (PUMPS - 1) * PUMPS_APART
  return isPumping && !isLast && toNext === HICCUP_STEPS
}

/** His arms and his hat are a part of him too: whoever hits them hits him. */
const ABOUT_HIM = { aside: 52, above: 56 }
/** He is never where his arms are for who touches him. */
const limbsOf = (foe: Foe): Part[] => {
  const { left, right, top, bottom } = boxOf(foe)
  const { aside, above } = ABOUT_HIM
  const box = {
    left: left - aside,
    right: right + aside,
    top: top - above,
    bottom,
  }
  return [{ box, hurts: false }]
}

/** A fat old bellows. He has all the wind, and so he says that he is the music. */
export const huffkin: FoeKind = {
  name: "Huffkin",
  mark: "h",
  width: WIDTH,
  height: HEIGHT,
  health: HEALTH,
  weight: 40,
  touch: 21,
  gold: 110,
  isBoss: true,
  // He falls by himself, so that he can hop up through the balconies.
  flies: true,
  pace: paceOf,
  fury: furyOf,
  isHarmless,
  softness,
  parts: limbsOf,
  opening: (foe) => openingIn(foe, TURNS),
  counter: counterOf(isAnswer),
  inhales,
  isTugged,
  act(foe, run) {
    playDuet(foe, run, {
      turns: TURNS,
      solos: ["barge", "puffs"],
      close: ["barge", "flop"],
      lament: "pogo",
      stroll() {
        const away = run.hero.x - foe.x
        const far = Math.abs(away)
        const way = far > FARTHEST ? 1 : far < NEAREST ? -1 : 0
        const to = foe.x + way * Math.sign(away) * CELL_AHEAD
        goTo(foe, inRoom(to), WADDLE_SPEED)
      },
    })
    foe.height = heightNow(foe)
    if (isHiccup(foe)) {
      const { x, y, height } = foe
      const at = { x, y: y - height }
      run.events.push({ type: "antic", foe: "huffkin", what: "hics", ...at })
    }
  },
}
