import type { Foe } from "@/src/sim/foes/foe"
import { stepsToStrike } from "@/src/sim/foes/stenotaph"
import {
  FLIGHT_STEPS,
  LAST_SIGN,
  ruleOf,
} from "@/src/sim/foes/stenotaphAttacks"
import { CAUGHT_STEPS, isCaught } from "@/src/sim/foes/stenotaphMind"
import { clamp01, smooth } from "../between"
import { easeOut } from "../pose"
import type { FoeGlass } from "./figure"
import { LORDLY } from "./flinch"
import {
  arm,
  base,
  BRASS,
  brow,
  crackOf,
  daisy,
  ELBOW,
  eyes,
  FEATHER,
  foot,
  fore,
  glint,
  hands,
  hood,
  HOOD_AT,
  moss,
  mouths,
  neck,
  plate,
  plume,
  plumeTip,
  quill,
  scroll,
  sheet,
  slab,
  specs,
  STONE,
  STONE_LIGHT,
  streaks,
  swipe,
  tucked,
  WRIST,
} from "./stenotaphGlass"
import { drop, signs, signsOf } from "./stenotaphIdeas"
import { poses } from "./stenotaphPoses"

const TURN = Math.PI * 2

/** He tips over onto one corner, as old gravestones do, and only just doesn't fall. */
const LEANS_BY = 0.29
const LEANS_IN = 9
/** Before he is upright again he pulls himself up: that tells that it is over. */
const GETS_UP_IN = 20

/** How far he leans back from the way that he looks. */
const leanOf = (foe: Foe) => {
  if (!isCaught(foe)) return 0
  const { moodSteps } = foe
  const falls = easeOut(Math.min(1, moodSteps / LEANS_IN))
  const left = CAUGHT_STEPS - moodSteps
  const isUp = Math.max(0, 1 - Math.max(0, left) / GETS_UP_IN)
  const sways = Math.sin(moodSteps * 0.13) * 0.045
  return -(LEANS_BY + sways) * falls * (1 - isUp ** 2)
}

const NOTICES_FOR = 7
/** He pushes them up so far. */
const PUSHED_UP = 19

const specsOf = (foe: Foe) => {
  const left = stepsToStrike(foe)
  if (foe.mood !== "windup") return {}
  if (left <= LAST_SIGN) {
    const since = LAST_SIGN - left
    return { y: 9 * Math.exp(-since / 2.4) * Math.cos(since * 1.1) }
  }
  const up = smooth((foe.moodSteps - NOTICES_FOR) / 9)
  return { y: -PUSHED_UP * up, turn: -0.1 * up }
}
/** What isn't there has no width. */
const gone = (isThere: boolean) => ({ wide: isThere ? 0 : -1 })
const glintOf = (foe: Foe) => {
  const since = LAST_SIGN - stepsToStrike(foe)
  const size = since < 0 ? 0 : Math.sin(Math.PI * clamp01(since / 9))
  return { wide: size - 1, tall: size - 1, turn: since * 0.05 }
}

/** He swings both arms round and round, so as not to fall yet, and in the end in vain. */
const SWINGS = { from: 13, until: 50, times: 2 }
const swingOf = ({ attack, mood, moodSteps }: Foe) => {
  if (attack !== "flop" || mood !== "windup") return 0
  const { from, until, times } = SWINGS
  return -times * TURN * clamp01((moodSteps - from) / (until - from))
}

/** One line of writing: his hand goes over, and is back at once. */
const lineOf = (time: number, long: number) => {
  const part = (time % long) / long
  return part < 0.84 ? part / 0.84 : 1 - smooth((part - 0.84) / 0.16)
}
/** Every now and then he looks up from it, at whoever it is about. */
const GLANCES_EVERY = 46
const glanceOf = (time: number) => {
  const since = time % GLANCES_EVERY
  return smooth((since - 24) / 5) * (1 - smooth((since - 38) / 6))
}

const isReading = ({ attack, mood }: Foe) =>
  attack === "reads" && mood === "strike"
/** So long he says a word, and holds his tongue between two. */
const WORD = 13
const saysIt = ({ moodSteps }: Foe) => moodSteps % WORD < 8

/** What his eyes say, and not only by his mood. */
const eyesOf = (foe: Foe): keyof typeof eyes => {
  const { attack, mood, moodSteps } = foe
  if (mood === "windup") {
    if (moodSteps < NOTICES_FOR + 2) return "wide"
    if (attack === "flop") return moodSteps < 46 ? "shut" : "wide"
    if (attack === "reads") return "sly"
    return stepsToStrike(foe) <= LAST_SIGN ? "hot" : "angry"
  }
  if (mood === "strike") {
    if (attack === "reads") return saysIt(foe) ? "idle" : "sly"
    return attack === "flop" ? "wide" : "hot"
  }
  if (mood === "rest") {
    if (attack === "flop" || attack === "caught") return "dazed"
    return attack === "tired" && moodSteps % 40 > 30 ? "shut" : "tired"
  }
  if (attack === "wake") return "tired"
  if (attack === "crack") return moodSteps < 14 ? "wide" : "angry"
  return "idle"
}
const mouthOf = (foe: Foe): keyof typeof mouths => {
  const { attack, mood, moodSteps } = foe
  if (mood === "windup") {
    if (moodSteps < NOTICES_FOR + 2) return "round"
    if (attack === "flop") return moodSteps < 46 ? "grit" : "wide"
    if (attack === "reads") return "glad"
    return "grit"
  }
  if (mood === "strike") {
    if (attack === "reads") return saysIt(foe) ? "wide" : "round"
    return attack === "stamp" && moodSteps > FLIGHT_STEPS ? "grit" : "wide"
  }
  if (mood === "rest") {
    if (attack === "caught") return moodSteps < 26 ? "wide" : "round"
    return "round"
  }
  if (attack === "home") return "glad"
  if (attack === "crack") return moodSteps < 14 ? "wide" : "grit"
  return "idle"
}
const handOf = ({ attack, mood, moodSteps }: Foe): keyof typeof hands => {
  if (attack === "notes" || attack === "wake") return "grip"
  if (attack === "cross" && mood === "windup" && moodSteps > NOTICES_FOR)
    return "point"
  if (attack === "reads") return "point"
  if (mood !== "idle" || attack === "crack") return "open"
  return "grip"
}

const LOST = { isLost: true } as const
const ON_SLAB = { isLost: true, on: "slab" } as const
const ON_HOOD = { isLost: true, on: "hood" } as const
const ON_LIGHT = { isLost: true, light: "#8fa2ff", shine: 0.5 } as const
const DOWN = Math.PI / 2

/**
 * A gravestone that is a clerk. He was carved for somebody who then didn't need him,
 * stood about with an empty plate, and began to write down what others said.
 */
export const stenotaph: FoeGlass = {
  /** A stone that is knocked against: it rocks on its base, and what lies on it jumps. */
  takes: LORDLY,
  winces: ({ flung }) => ({
    slab: { turn: flung() * 0.09 },
    plate: { turn: flung(3) * 0.35 },
    hood: { turn: flung(1) * 0.14 },
    specs: { y: -Math.abs(flung(2)) * 17, turn: flung(3) * 0.3 },
    moss: { y: -Math.abs(flung(2)) * 9 },
    daisy: { turn: flung(4) * 0.9 },
    nearBrow: { y: -Math.abs(flung(1)) * 9 },
    farBrow: { y: -Math.abs(flung(1)) * 9 },
    nearArm: { turn: -flung(2) * 0.3 },
    farArm: { turn: flung(3) * 0.4 },
  }),
  scale: 1.18,
  scatters: 2.4,
  gives: 0.6,
  parts: {
    streaks: { ...ON_LIGHT, light: "#e6fff4", at: [0, -250], glass: streaks },
    swipe: { ...ON_LIGHT, at: [60, -150], glass: swipe },
    farFoot: { ...LOST, at: [-40, -27], glass: foot },
    nearFoot: { ...LOST, at: [40, -27], glass: foot },
    neck: { ...LOST, glass: neck },
    base: { ...LOST, glass: base },
    slab: { ...LOST, glass: slab },
    plate: { ...ON_SLAB, at: [2, -103], late: 0.3, glass: plate },
    ...signs,
    firstCrack: {
      ...ON_SLAB,
      glass: crackOf([-44, -222, -50, -200, -36, -190, -58, -168, -54, -146]),
    },
    secondCrack: {
      ...ON_SLAB,
      glass: crackOf([76, -118, 58, -112, 60, -96, 50, -76, 60, -68]),
    },
    tucked: { ...ON_SLAB, at: [44, -200], late: 0.4, glass: tucked },
    hood: { ...ON_SLAB, at: HOOD_AT, glass: hood },
    mouth: { ...ON_HOOD, at: [2, 41], looks: mouths, wears: mouthOf },
    eyes: {
      ...ON_HOOD,
      at: [0, -4],
      blinks: true,
      looks: eyes,
      wears: eyesOf,
    },
    specs: { ...ON_HOOD, at: [0, -4], hops: 0.6, glass: specs },
    farBrow: { ...ON_HOOD, at: [-26, -32], hops: 0.3, glass: brow(-1) },
    nearBrow: { ...ON_HOOD, at: [26, -32], hops: 0.3, glass: brow(1) },
    glint: {
      ...ON_HOOD,
      light: "#fff0b0",
      shine: 0.7,
      at: [0, -4],
      glass: glint,
    },
    moss: { ...ON_SLAB, at: [-6, -232], glass: moss },
    daisy: { ...ON_SLAB, at: [-24, -226], late: 0.75, glass: daisy },
    farArm: { ...ON_SLAB, at: [-80, -144], points: DOWN, glass: arm },
    farFore: {
      ...LOST,
      on: "farArm",
      at: [0, ELBOW],
      points: DOWN,
      late: 0.22,
      glass: fore,
    },
    sheet: {
      ...LOST,
      on: "farFore",
      at: [2, WRIST + 12],
      late: 0.3,
      glass: sheet,
    },
    farHand: {
      ...LOST,
      on: "farFore",
      at: [0, WRIST],
      looks: { idle: hands.grip, ...hands },
      wears: handOf,
    },
    nearArm: { ...ON_SLAB, at: [80, -144], points: DOWN, glass: arm },
    nearFore: {
      ...LOST,
      on: "nearArm",
      at: [0, ELBOW],
      glass: fore,
    },
    quill: {
      ...LOST,
      on: "nearFore",
      at: [1, WRIST + 12],
      isBehind: true,
      glass: quill,
    },
    plume: {
      ...LOST,
      on: "quill",
      at: [12, 0],
      glass: plume,
    },
    plumeTip: {
      ...LOST,
      on: "plume",
      at: [92, -1],
      points: 0,
      isBehind: true,
      late: 0.28,
      glass: plumeTip,
    },
    drop,
    scroll: {
      ...LOST,
      on: "nearFore",
      at: [0, WRIST + 14],
      late: 0.45,
      bends: [0.15, 0.08, -0.04, -0.08, 0, 0.1].map((by) => DOWN + by),
      glass: scroll,
    },
    nearHand: { ...LOST, on: "nearFore", at: [0, WRIST], glass: hands.grip },
  },
  // Nothing of him flies about: `furniture/lastPage.ts` shows what becomes of him.
  poses,
  acts: (foe) => (foe.attack === "rule" ? `rule ${ruleOf(foe)}` : foe.attack),
  stirs({ foe, time, down }) {
    const { attack, mood, moodSteps, cracks } = foe
    const breath = Math.sin(time / 26)
    const isBusy = attack === "notes"
    const isWriting = isBusy || attack === "wake"
    const isCalm = mood === "idle" && !isWriting && attack !== "crack"
    const lean = leanOf(foe)
    const swing = swingOf(foe)

    // He pants with all of him, and his shoulders come after that.
    const pants =
      mood === "rest" && !isCaught(foe) ? Math.sin(moodSteps * 0.27) : 0
    const word = isReading(foe)
      ? Math.sin(((moodSteps % WORD) / WORD) * Math.PI)
      : 0
    // As he holds his breath he is still, and yet all of him strains, more and more.
    const strains =
      mood === "windup"
        ? Math.sin(time * 1.7) * 0.012 * clamp01((moodSteps - 24) / 30)
        : 0
    const row = isWriting ? lineOf(time, isBusy ? 26 : 44) : 0
    const glance = isBusy ? glanceOf(moodSteps) : 0
    const nib = isWriting ? Math.sin(time * (isBusy ? 1.25 : 0.8)) : 0
    const isLying = attack === "flop" && mood === "rest"
    // He strikes, and it is gone before one has seen it.
    const isSwept =
      (attack === "cross" || attack === "rule") &&
      (mood === "strike" ? moodSteps <= 2 : stepsToStrike(foe) <= 2)
    const isHigh = attack === "rule" && ruleOf(foe) === "high"
    const falls =
      attack === "stamp" && mood === "strike"
        ? clamp01((down - 9) / 14)
        : attack === "flop" && mood === "strike" && moodSteps < 8
          ? 0.5
          : 0
    const flails = isCaught(foe) ? Math.sin(moodSteps * 0.36) : 0

    return {
      all: { turn: lean, tall: pants * 0.012 },
      slab: {
        tall: breath * 0.008 + word * 0.03,
        y: pants * -4,
        turn: strains,
      },
      hood: {
        // His face goes along with what he writes, and comes back for the next line.
        x: isWriting ? (row - 0.5) * 9 * (1 - glance) + glance * 9 : 0,
        y: (isCalm ? breath * 1.6 : 0) + pants * -2 - glance * 13 - word * 5,
        turn: flails * 0.04,
      },
      farBrow: { y: glance * -6 - word * 4 },
      nearBrow: { y: glance * -6 - word * 4 },
      mouth: { x: isBusy ? nib * 0.8 : 0, tall: word * 0.3 },
      specs: specsOf(foe),
      glint: glintOf(foe),
      plate: { turn: flails * 0.1 },
      sheet: gone(isWriting),
      tucked: gone(attack === "reads"),
      // All of it falls open, as soon as his hand is up.
      scroll: (() => {
        const open =
          attack === "reads"
            ? mood === "strike"
              ? 1
              : easeOut(clamp01((moodSteps - 11) / 12))
            : 0
        return { wide: open - 1, tall: open - 1 }
      })(),
      streaks: { wide: falls - 1, tall: falls - 1 },
      swipe: {
        wide: isSwept ? 0 : -1,
        tall: isSwept
          ? attack === "rule"
            ? isHigh
              ? -0.45
              : -0.6
            : -0.1
          : -1,
        y: isSwept && attack === "rule" && !isHigh ? 72 : 0,
        turn: attack === "rule" ? (isHigh ? 0.2 : 0.3) : 0.1,
      },
      // He writes with all of his arm, and his pen flies.
      nearArm: { turn: swing + (0.5 - row) * 0.34 + flails * 0.3 },
      nearFore: { turn: nib * 0.07 },
      farArm: { turn: -swing + flails * 0.3 + word * 0.12 },
      farFore: { turn: word * 0.3 },
      quill: { turn: nib * 0.1 + (isCalm ? breath * 0.05 : 0) },
      nearFoot: {
        turn: lean * 1.4 + (isLying ? Math.sin(moodSteps * 0.4) * 0.28 : 0),
      },
      farFoot: { turn: isLying ? Math.sin(moodSteps * 0.4 + 2) * 0.28 : 0 },
      firstCrack: gone(cracks > 0),
      secondCrack: gone(cracks > 1),
      ...signsOf(foe),
    }
  },
  splinters: [STONE, STONE_LIGHT, BRASS, FEATHER, "#8fb4ff"],
}
