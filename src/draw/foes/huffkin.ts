import type { Foe } from "@/src/sim/foes/foe"
import { huffkin as rules, PUMPS_APART } from "@/src/sim/foes/huffkin"
import type { FoeGlass } from "./figure"
import { LORDLY } from "./flinch"
import {
  breathe,
  eyesOf,
  isDown,
  LEATHER,
  momentOf,
  mouthOf,
  poses,
  pressedIn,
  SCALE,
  flightOf,
  hatAfter,
} from "./huffkin/acts"
import {
  board,
  boot,
  BRASS,
  brolly,
  brow,
  cheek,
  coil,
  CREAM,
  eyeLooks,
  fold,
  lining,
  mitten,
  mouthLooks,
  nozzle,
  OAK,
  PINK,
  pipe,
  PLUM,
  sleeve,
  smear,
  TEAL,
  tiara,
  weight,
  whisker,
} from "./huffkin/glass"

/** While he uses what he has brought, it is drawn in `duetIdeas.ts`. */
const IN_USE = ["rope", "tangle", "knot", "umbrella"]
const isInUse = ({ mood, attack }: Foe) =>
  attack === "to rope" || (mood !== "idle" && IN_USE.includes(attack))
const hiddenUnless = (isShown: boolean) => ({
  wide: isShown ? 0 : -1,
  tall: isShown ? 0 : -1,
})

const HOP_FEET = 86
const isOnPipe = ({ attack, height }: Foe) =>
  attack === "pogo" && height > rules.height

const FOLDS = 4
const FOLD_NAMES = ["fold1", "fold2", "fold3", "fold4"] as const
/** Where his leather begins, over the middle of the lower board. */
const BOTTOM = -8

/** Where his leather is, so far up in it, if it is bent like this. */
const spineAt = (part: number, long: number, bend: number) => {
  const turn = part * bend
  const isStraight = Math.abs(bend) < 0.01
  return {
    x: isStraight ? 0 : (long * (1 - Math.cos(turn))) / bend,
    y: BOTTOM - (isStraight ? long * part : (long * Math.sin(turn)) / bend),
    turn,
  }
}

/** How far round the rope is that he turns. */
const roundOf = ({ moodSteps, aimY }: Foe) =>
  (moodSteps / (aimY || 1)) * 2 * Math.PI

/** From 0 up to 1 and down again, between these two times. */
const bump = (time: number, from: number, to: number) => {
  const part = (time - from) / (to - from)
  return part <= 0 || part >= 1
    ? 0
    : Math.min(1, Math.sin(part * Math.PI) * 1.6)
}
/** What he does for himself as soon as he only stands there, one thing each time. */
const HABIT = { count: 3, every: 90, from: 12, to: 74 }
type Idling = { still: number; done: number }
const idlings = new WeakMap<Foe, Idling>()
/** Which of his habits he is at, and for how long. */
const habitOf = (foe: Foe, isStill: boolean) => {
  const now = idlings.get(foe) ?? { still: 0, done: 0 }
  idlings.set(foe, now)
  const isOver = now.still >= HABIT.every
  if (now.still > HABIT.from && (isOver || !isStill)) now.done += 1
  now.still = isStill && !isOver ? now.still + 1 : 0
  return { which: now.done % HABIT.count, habit: now.still }
}

/** A fat old bellows with a weight for a hat, and a nozzle for a nose. */
export const huffkin: FoeGlass = {
  scale: SCALE,
  scatters: 2,
  trick: ["nozzle"],
  guards: [...FOLD_NAMES],
  acts: momentOf,
  parts: {
    smear: {
      at: [0, -70],
      light: PINK,
      shine: 0.25,
      isLost: true,
      glass: smear,
    },
    pipe: { glass: pipe },
    backBoot: { at: [-46, 0], glass: boot },
    frontBoot: { at: [38, 0], glass: boot },
    body: { at: [0, -42] },
    brolly: { on: "body", at: [-70, -52], hops: 0.1, glass: brolly },
    chestBack: { on: "body" },
    backArm: { on: "chestBack", at: [-84, 12], glass: sleeve },
    backHand: { on: "backArm", at: [0, 29], late: 0.25, glass: mitten },
    lining: { on: "body", glass: lining },
    fold1: { on: "body", glass: fold() },
    fold2: { on: "body", glass: fold(true) },
    fold3: { on: "body", glass: fold() },
    fold4: { on: "body", glass: fold() },
    lid: { on: "body", glass: board },
    weight: { on: "lid", at: [-6, -9], glass: weight },
    tiara: { on: "lid", at: [54, -14], hops: 0.2, glass: tiara },
    base: { on: "body", at: [0, 2], glass: board },
    // It is too large for his folds, and lies over the board above it.
    chest: { on: "body" },
    frontArm: { on: "chest", at: [84, 14], glass: sleeve },
    frontHand: { on: "frontArm", at: [0, 29], late: 0.25, glass: mitten },
    face: { on: "chest", at: [25, -8] },
    mouth: {
      on: "face",
      at: [6, 54],
      looks: mouthLooks,
      wears: mouthOf,
    },
    eyes: {
      on: "face",
      at: [0, -16],
      blinks: true,
      looks: eyeLooks,
      wears: eyesOf,
    },
    backBrow: { on: "face", at: [-19, -41], glass: brow(1) },
    frontBrow: { on: "face", at: [43, -41], glass: brow(-1) },
    backCheek: { on: "face", at: [-22, 27], glass: cheek },
    frontCheek: { on: "face", at: [36, 33], glass: cheek },
    backWhisker: { on: "face", at: [10, 41], late: 0.2, glass: whisker(-1) },
    nozzle: { on: "face", at: [12, 23], glass: nozzle },
    frontWhisker: { on: "face", at: [12, 41], late: 0.2, glass: whisker(1) },
    coil: { on: "body", at: [-72, -66], hops: 0.15, glass: coil },
  },
  poses,
  stirs({ foe, time, walked, flung }) {
    const { mood, attack, moodSteps, isAlone } = foe
    const look = `${mood} ${attack}`
    const isUp = isOnPipe(foe)
    const feet = isUp ? -HOP_FEET : 0
    const isRunning = look === "strike barge"
    const pace = walked / (isRunning ? 26 : mood === "strike" ? 24 : 13)
    const isWalking =
      foe.vx !== 0 &&
      (mood === "idle" ||
        isRunning ||
        ["strike umbrella", "strike tangle"].includes(look))
    const isStill = mood === "idle" && !isWalking && !attack.startsWith("en")
    const isShouting = attack === "quarrel"
    const isWarning = mood === "windup"
    const shiver =
      isWarning && moodSteps > 30
        ? Math.sin(time * 2.1) * Math.min(1, (moodSteps - 30) / 30)
        : 0
    const roll = Math.sin(pace)
    const isScraping = look === "windup barge" && moodSteps > 20
    const scrape = isScraping ? Math.sin(moodSteps * 0.42) : 0

    // What he does for himself, if nobody wants anything of him.
    const { which, habit } = habitOf(foe, isStill)
    const [tips, twirls, swells] = [0, 1, 2].map((one) =>
      one === which ? bump(habit, HABIT.from, HABIT.to) : 0,
    )
    // While they are announced, he sees to it that he looks his best.
    const preens = attack === "entrance" ? bump(moodSteps, 96, 142) : 0
    const curls = twirls + preens

    const more = (() => {
      // He rolls from one foot to the other, and each step squeezes a little out of him.
      if (isRunning) return { tall: Math.sin(pace * 2) * 0.1 }
      if (isWalking)
        return {
          tall: -0.16 * Math.abs(roll),
          bend: roll * 0.3,
          lean: roll * 0.09,
        }
      if (look === "windup skylark") return { tall: pressedIn(foe) }
      if (look === "idle encore")
        return { tall: Math.sin(moodSteps * 0.1) * 0.16 }
      if (look === "rest knot") return { tall: Math.sin(moodSteps * 0.5) * 0.1 }
      if (attack === "ends")
        return { tall: Math.sin(time * 1.3) * (moodSteps < 74 ? 0.05 : 0.01) }
      if (mood === "rest" && !isShouting && attack !== "flat")
        // In fast, and out long
        return {
          tall: Math.sin(time * 0.17 + Math.sin(time * 0.17) * 0.5) * 0.15,
          bend: Math.sin(time * 0.085) * 0.12,
        }
      if (isDown(foe)) return { tall: Math.max(0, Math.sin(time * 0.24)) * 0.1 }
      if (isScraping)
        return { lean: scrape * 0.05, bend: -scrape * 0.17, x: -scrape * 6 }
      // On one foot, and what it stands on is round.
      if (isWarning && isUp) {
        const wobble = Math.sin(moodSteps * 0.42) * Math.max(0, 46 - moodSteps)
        return { lean: wobble * 0.005, bend: wobble * -0.008 }
      }
      if (look === "strike rope") {
        const way = Math.sin(roundOf(foe))
        return { tall: way * 0.13, bend: way * -0.16, lean: way * -0.05 }
      }
      if (look === "strike chord" && moodSteps % PUMPS_APART > 18) {
        const pants = moodSteps % PUMPS_APART < 40
        return {
          tall: Math.sin(time * (pants ? 0.5 : 1.9)) * (pants ? 0.1 : 0.02),
        }
      }
      if (isWarning) return { tall: shiver * 0.02, bend: shiver * 0.02 }
      if (!isStill) return {}
      return {
        tall: Math.sin(time * 0.06) * 0.05 + swells * 0.32 + tips * 0.1,
        bend: Math.sin(time * 0.03) * 0.05 - swells * 0.3 - tips * 0.1,
        wide: swells * 0.06,
      }
    })()

    const { shape, hat, hatTurn } = breathe(foe, more)
    // A blow squeezes a puff out of him: he folds, his hat hops, his moustache stands up.
    const squeezed = Math.abs(flung())
    const tall = Math.max(-0.9, shape.tall - squeezed * 0.24)
    const bend = shape.bend + flung(1) * 0.45
    const long = LEATHER * (1 + tall)
    // As much leather as there was: what is pressed gets wider, and what is pulled thin.
    const wide = shape.wide - tall * 0.1
    const middle = spineAt(0.5, long, bend)
    const top = spineAt(1, long, bend)
    const isRound = shape.wide > 0
    const folds = Object.fromEntries(
      FOLD_NAMES.map((name, i) => {
        const part = (i + 0.5) / FOLDS
        // He is a barrel when he is full, and no box.
        const belly = isRound ? Math.sin(part * Math.PI) - 0.45 : 0
        return [
          name,
          {
            ...spineAt(part, long, bend),
            tall: Math.max(-0.5, tall * 0.86) + Math.abs(bend) * 0.34,
            wide: wide * (isRound ? belly * 1.9 : 1),
          },
        ]
      }),
    )

    // His own leather stays in the air behind him, for as long as one looks.
    const smears = (() => {
      const isOut = moodSteps >= 1 && moodSteps <= 5
      const fades = 1 - moodSteps * 0.13
      if (look === "strike barge" && isOut)
        return { x: -60, y: 20, turn: -1.5, wide: -0.25, tall: fades }
      if (look === "strike flop" && isOut)
        return { y: 90, turn: Math.PI, wide: 0, tall: fades }
      if (look === "strike skylark" && isOut)
        return { y: -60, wide: -0.2, tall: fades }
      return hiddenUnless(false)
    })()

    const lift = (at: number) =>
      isWalking && !isUp
        ? Math.min(0, Math.sin(pace + at)) * (isRunning ? 26 : 16)
        : 0
    const stride = isRunning ? 30 : 12
    const shout = Math.sin(time * 0.7)
    const flight = flightOf(foe)
    const kick = isDown(foe) ? Math.sin(time * 0.3) : 0
    return {
      ...folds,
      all: {
        turn: shape.lean + flight.turn,
        x: shape.x + flight.x,
        y: shape.y + flight.y,
      },
      smear: smears,
      lining: { ...middle, tall: long / 84 - 1, wide: wide - 0.04 },
      lid: {
        ...top,
        wide: Math.max(-0.2, wide * 0.3),
      },
      chest: middle,
      chestBack: middle,
      pipe: hiddenUnless(isUp),
      tiara: { ...hiddenUnless(isAlone), turn: 0.18 },
      weight: {
        x: (isAlone ? -26 : 0) - roll * (isWalking ? 5 : 0),
        y: -Math.abs(flung(2)) * 30 - hat - tips * 9 - hatAfter(foe) * 190,
        turn: hatTurn + hat * 0.006 - tips * 0.3,
      },
      coil: hiddenUnless(foe.brings === "rope" && !isInUse(foe)),
      brolly: {
        ...hiddenUnless(foe.brings === "umbrella" && !isInUse(foe)),
        turn: -0.42,
      },
      body: { y: feet - (isRunning ? 14 : 0) },
      // However flat he is, he looks over the edge of himself.
      face: { y: Math.min(0, tall + 0.35) * 42 - (isRunning ? 6 : 0) },
      backBoot: {
        x: isUp ? 24 : isWalking ? Math.cos(pace) * stride : 0,
        y: feet + lift(0) - Math.max(0, kick) * 8,
        turn: isWalking ? Math.min(0, Math.sin(pace)) * -0.4 : kick * 0.3,
      },
      frontBoot: {
        x:
          (isUp ? -26 : isWalking ? -Math.cos(pace) * stride : 0) - scrape * 17,
        y:
          feet +
          lift(Math.PI) -
          Math.max(0, scrape) * 12 -
          Math.max(0, -kick) * 8,
        turn: isWalking
          ? Math.max(0, Math.sin(pace)) * 0.4
          : scrape * 0.3 - kick * 0.3,
      },
      frontArm: {
        turn:
          (isShouting
            ? shout * 0.4
            : look === "strike rope"
              ? Math.sin(roundOf(foe)) * -0.45
              : Math.sin(time * 0.06) * 0.06) -
          tips * 2.3 -
          curls * 0.9 +
          (isWalking && !isRunning ? roll * 0.35 : 0) +
          shiver * 0.03,
        tall: tips * 0.55,
      },
      frontHand: {
        turn:
          -tips * 0.3 -
          curls * (1.3 + Math.sin(time * 0.3) * 0.25) +
          swells * 0.2,
      },
      backArm: {
        turn:
          (isShouting ? -shout * 0.3 : 0) +
          (isWalking && !isRunning ? roll * 0.35 : 0) -
          swells * 0.2,
      },
      nozzle: { turn: (isShouting ? shout * 0.12 : 0) - swells * 0.25 },
      mouth: { tall: isShouting ? shout * 0.25 : 0 },
      frontWhisker: { turn: -curls * (0.5 + Math.sin(time * 0.3) * 0.2) },
      backBrow: { y: -tips * 8 - swells * 5 },
      frontBrow: { y: -tips * 8 - curls * 9 - swells * 5 },
    }
  },
  takes: LORDLY,
  winces: true,
  splinters: [PLUM, BRASS, OAK, PINK, CREAM, TEAL],
}
