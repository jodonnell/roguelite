import { BUMP_EVERY } from "@/src/sim/foes/duet"
import type { Foe } from "@/src/sim/foes/foe"
import {
  isHighNow,
  LAST_SIGN,
  leanOf,
  stepsToStrike,
  sungOf,
} from "@/src/sim/foes/treble"
import { clamp01, smooth } from "../between"
import type { Glass } from "../glass/paintPart"
import type { FoeGlass } from "./figure"
import { LORDLY } from "./flinch"
import * as glass from "./trebleGlass"
import { isEnding } from "./lastBreath"
import { LAST_NOTE, OPENS, poses, SHUTS } from "./treblePoses"

const SCALE = 0.8
/** Half of her height, and of her width, in the rules. */
const HALF_HEIGHT = 138
const HALF_WIDTH = 42

const DOWN = Math.PI / 2

/** Before he is awake she taps her foot, and then she shows off. */
const ENTRANCE = { waits: 96, sings: 112 }
/** She gives a start for so long, before all else. */
const NOTICES_FOR = 8
/** She puts on what she has kept of him. */
const CROWNED = { from: 62, until: 74 }

/** While she looks on she does one of these, and then nothing for a while. */
const HABITS = ["pats", "looks down", "hums"] as const
const HABIT = { from: 26, steps: 70, every: 130 }
const habitOf = ({ moodSteps, turns }: Foe) => {
  const since = moodSteps - HABIT.from
  if (since < 0 || since % HABIT.every > HABIT.steps) return undefined
  return HABITS[(turns + Math.floor(since / HABIT.every)) % HABITS.length]
}

/** From which part of a wind-up on it goes by another name. */
const PARTS: Readonly<Record<string, readonly (readonly [number, string])[]>> =
  {
    timber: [[0.52, "holds"]],
    scale: [
      [0.42, "1"],
      [0.52, "2"],
      [0.62, "3"],
      [0.72, "4"],
    ],
    chord: [
      [0.16, "1"],
      [0.38, "2"],
      [0.6, "3"],
    ],
    skylark: [[0.3, "holds"]],
    dive: [[0.26, "holds"]],
    yodel: [[0.48, "holds"]],
    umbrella: [[0.42, "holds"]],
  }
/** What he jumps onto takes her up at once, so there is no time for a start. */
const IS_NO_START = ["skylark", "dive"]

/** What she does, as one word more than her attack. */
const actOf = (foe: Foe): string => {
  const { attack, mood, moodSteps } = foe
  if (mood === "windup") {
    const left = stepsToStrike(foe)
    if (moodSteps < NOTICES_FOR && !IS_NO_START.includes(attack))
      return `${attack} starts`
    if (left <= LAST_SIGN) return `${attack} last`
    const part = moodSteps / (moodSteps + left)
    const now = PARTS[attack]?.findLast(([from]) => part >= from)
    return now ? `${attack} ${now[1]}` : attack
  }
  if (attack === "yodel" && mood === "strike") {
    return isHighNow(foe) ? "yodel high" : "yodel low"
  }
  if (attack === "entrance" && moodSteps > ENTRANCE.sings)
    return "entrance sings"
  const isIdle =
    mood === "idle" && !["entrance", "grief", "encore"].includes(attack)
  return (isIdle && !attack.startsWith("to ") && habitOf(foe)) || attack
}

/** What is shown of her is asked for by what she does, and goes by her attack alone. */
const byAttack =
  <Shown>(shows: (foe: Foe) => Shown) =>
  (foe: Foe): Shown => {
    const { attack } = foe
    const isOnHerWay = attack.startsWith("to ")
    return shows({ ...foe, attack: isOnHerWay ? attack : attack.split(" ")[0] })
  }

const SINGS = ["chord", "yodel", "umbrella", "scale"]
const isSinging = ({ attack, mood, moodSteps }: Foe) =>
  (attack === "ends" &&
    moodSteps >= LAST_NOTE.from &&
    moodSteps < LAST_NOTE.until) ||
  (mood === "strike" && SINGS.includes(attack)) ||
  attack === "encore" ||
  (attack === "entrance" && moodSteps > ENTRANCE.sings)
/** Her jaw is as far open as it goes, so she has no lips. */
const isOpen = (foe: Foe) => {
  const { attack, mood, moodSteps } = foe
  if (isSinging(foe)) return true
  if (mood === "strike") return attack !== "skylark" && attack !== "rope"
  if (attack === "grief") return moodSteps < 78
  if (mood === "windup")
    return attack === "timber" && stepsToStrike(foe) <= LAST_SIGN
  return mood === "rest" && attack === "quarrel"
}

const eyesOf = (foe: Foe): keyof typeof glass.eyes => {
  const { attack, mood, moodSteps } = foe
  if (mood === "windup") {
    if (moodSteps < NOTICES_FOR + 2) return "wide"
    if (stepsToStrike(foe) <= LAST_SIGN)
      return attack === "timber" || attack === "dive" ? "wide" : "hot"
    if (["timber", "chord", "yodel"].includes(attack)) return "shut"
    return attack === "scale" || attack === "umbrella" ? "sly" : "angry"
  }
  if (mood === "strike") {
    if (attack === "timber") return "shut"
    if (attack === "dive" || attack === "tangle") return "wide"
    return attack === "skylark" ? "hot" : "shut"
  }
  if (isEnding(foe)) {
    if (moodSteps < LAST_NOTE.from) return "wide"
    if (moodSteps < LAST_NOTE.until) return "shut"
    return moodSteps < SHUTS[2] + 20 ? "wide" : "dazed"
  }
  if (mood === "rest") {
    if (["timber", "dive", "flat"].includes(attack)) return "dazed"
    if (attack === "knot" || attack === "quarrel") return "angry"
    return moodSteps % 44 > 30 ? "shut" : "tired"
  }
  if (attack === "grief")
    return moodSteps < 16 ? "wide" : moodSteps < 78 ? "shut" : "sly"
  if (isSinging(foe)) return "shut"
  if (attack === "entrance" && moodSteps < OPENS[2] + 13)
    return moodSteps < OPENS[0] ? "shut" : "wide"
  return attack.startsWith("to ") ? "sly" : "idle"
}
const mouthOf = (foe: Foe): keyof typeof glass.mouths | undefined => {
  const { attack, mood, moodSteps } = foe
  if (isOpen(foe)) return undefined
  if (mood === "windup")
    return moodSteps < NOTICES_FOR + 2 || attack === "timber" ? "round" : "grit"
  if (mood === "rest") return attack === "knot" ? "grit" : "round"
  return "idle"
}
const handOf = ({ attack, mood, moodSteps }: Foe): keyof typeof glass.hands => {
  if (attack === "rope" || (attack === "dive" && mood === "windup"))
    return "fist"
  if (attack === "scale" && (mood === "strike" || moodSteps > 20))
    return "point"
  if (attack === "skylark") return "idle"
  if (attack === "quarrel") return "point"
  if (mood === "windup" && attack === "timber") return "idle"
  return mood === "idle" && attack !== "grief" ? "idle" : "open"
}
const otherHandOf = (foe: Foe): keyof typeof glass.hands =>
  handOf(foe) === "point" ? "idle" : handOf(foe)

/** She draws back from him, and brings all of her down on his head. */
const swats = (steps: number) => {
  const since = steps % BUMP_EVERY
  const before = BUMP_EVERY - 12
  return since < 6
    ? 0.3
    : since < before
      ? -0.14
      : -0.14 + (since - before) * 0.037
}

/** Her finger goes along the ceiling, from note to note, and each of them drops. */
const conductsAt = (foe: Foe) => {
  const { part, way } = sungOf(foe)
  const beat = part > 0 && part < 1 ? Math.abs(Math.sin(part * Math.PI * 9)) : 0
  // Forwards is a turn against the clock, whichever way she faces.
  return (0.5 - part) * way * foe.facing * 1.5 + beat * 0.14
}

const TURNS_IN = 18
/** A figure makes itself so narrow in the first steps after a turn: not this one. */
const NARROWED = [0.5, 0.85]
/** She is round, so she never gets thin as a pane. */
const THIN = 0.6
const turnings = new WeakMap<Foe, { facing: number; since: number }>()
/** She turns round as a pillar does, and for 18 steps it can be seen how. */
const turnsRound = (foe: Foe) => {
  const { facing } = foe
  const last = turnings.get(foe) ?? { facing, since: TURNS_IN }
  const since = last.facing === facing ? last.since + 1 : 0
  turnings.set(foe, { facing, since })
  const way = -Math.cos(Math.PI * smooth(clamp01((since + 1) / TURNS_IN)))
  const wide = Math.abs(way) < THIN ? (way < 0 ? -THIN : THIN) : way
  return {
    wide: wide / (NARROWED[since] ?? 1) - 1,
    swings: Math.sin(Math.PI * clamp01(since / (TURNS_IN + 8))),
  }
}

/** Each of her tubes that shuts throws up what she has on her head. */
const thrownUp = (foe: Foe) => {
  if (!isEnding(foe)) return 0
  const since =
    foe.moodSteps - (SHUTS.findLast((at) => foe.moodSteps >= at) ?? 0)
  const isShut = foe.moodSteps >= SHUTS[0]
  return isShut && since < 14 ? Math.sin((since / 14) * Math.PI) : 0
}

/** What isn't there has no size. */
const sized = (size: number) => ({ wide: size - 1, tall: size - 1 })
/** The stone at her brow flashes, and she lets go. */
const flashOf = (foe: Foe) => {
  const since = LAST_SIGN - stepsToStrike(foe)
  if (foe.mood !== "windup" || since < 0) return sized(0)
  return {
    ...sized(Math.sin(Math.PI * clamp01((since + 1) / 10)) * 0.9),
    turn: since * 0.06,
  }
}
/** How far her voice has come up in her, and is about to come out. */
const voiceOf = (foe: Foe, time: number) => {
  if (isSinging(foe)) return 1 + Math.sin(time * 1.5) * 0.12
  if (foe.mood !== "windup" || !SINGS.includes(foe.attack)) return 0
  return 0.9 * smooth(1 - stepsToStrike(foe) / (LAST_SIGN * 2))
}

const isFalling = ({ attack, mood }: Foe) =>
  attack === "timber" && mood === "strike"
const isFlying = ({ attack, mood }: Foe) =>
  mood === "strike" && (attack === "dive" || attack === "skylark")

/** As she falls or flies, her own glass is drawn out behind her. */
const smearsOf = (foe: Foe, down: number) => {
  const { moodSteps } = foe
  const falls = isFalling(foe)
    ? clamp01((moodSteps - 3) / 3) * (1 - clamp01((moodSteps - 11) / 3))
    : 0
  const flies = isFlying(foe) ? clamp01((Math.abs(down) - 8) / 24) : 0
  return { falls, flies: Math.sign(down) * flies }
}

/** What is mere light is only painted while it is seen. */
const onlyIf = (shines: Glass, isSeen: (foe: Foe) => boolean) => ({
  looks: { shines },
  wears: byAttack((foe) => (isSeen(foe) ? "shines" : undefined)),
})

const ON_BODY = { on: "body" } as const
const ON_HEAD = { on: "head" } as const
const SHOULDER = { x: 41, y: -76 }

/** A tall tin organ pipe, with a tiara, and her nose in the air. */
export const treble: FoeGlass = {
  /** Tin rings: she quivers from her hem to her tiara, and both hands fly up. */
  takes: LORDLY,
  winces: ({ flung }) => ({
    hips: { x: flung() * 10 },
    body: { turn: flung() * 0.16 },
    head: { turn: flung(2) * 0.3, y: -Math.abs(flung(1)) * 7 },
    tiara: { y: -Math.abs(flung(3)) * 24, turn: flung(4) * 0.5 },
    stole: { turn: flung(4) * 0.5 },
    skirt: { turn: flung(3) * -0.1 },
    frontArm: { turn: -Math.abs(flung(1)) * 0.8 },
    backArm: { turn: Math.abs(flung(2)) * 0.8 },
  }),
  scale: SCALE,
  scatters: 2,
  gives: 0.7,
  trick: ["lip"],
  guards: ["body", "skirt"],
  parts: {
    sweep: {
      light: glass.TIN,
      shine: 0.5,
      ...onlyIf(glass.sweep, isFalling),
    },
    streaks: {
      light: glass.GOLD,
      shine: 0.5,
      ...onlyIf(glass.streaks, isFlying),
    },
    hips: {},
    backLeg: { on: "hips", at: [-16, -glass.LEG], glass: glass.leg },
    frontLeg: { on: "hips", at: [12, -glass.LEG], glass: glass.leg },
    sleeve: { on: "hips", at: [0, glass.SKIRT_TOP], glass: glass.sleeve },
    skirt: { on: "hips", glass: glass.skirt },
    body: { on: "hips", at: [0, glass.SKIRT_TOP + 6], glass: glass.belly },
    stole: {
      ...ON_BODY,
      at: [-24, -84],
      isBehind: true,
      late: 0.55,
      bends: [0.75, 0.3, 0.06, -0.06, -0.04].map((by) => DOWN + by),
      glass: glass.stole,
    },
    backArm: {
      ...ON_BODY,
      at: [-SHOULDER.x, SHOULDER.y],
      isBehind: true,
      points: DOWN,
      glass: glass.upperArm,
    },
    backFore: {
      on: "backArm",
      at: [0, glass.ELBOW],
      points: DOWN,
      late: 0.18,
      glass: glass.foreArm,
    },
    backHand: {
      on: "backFore",
      at: [0, glass.WRIST],
      points: DOWN,
      late: 0.35,
      looks: glass.hands,
      wears: byAttack(otherHandOf),
    },
    mouth: {
      ...ON_BODY,
      at: [8, -83],
      looks: glass.mouths,
      wears: byAttack(mouthOf),
    },
    throat: {
      ...ON_BODY,
      at: [-glass.HEAD_X, glass.BODY_TOP + 2],
      glass: glass.throat,
    },
    voice: {
      ...ON_BODY,
      light: "#ffc640",
      shine: 0.75,
      at: [14, glass.BODY_TOP - 8],
      ...onlyIf(glass.voice, (foe) => voiceOf(foe, 0) > 0),
    },
    head: {
      ...ON_BODY,
      at: [-glass.HEAD_X, glass.BODY_TOP + 2],
      glass: glass.head,
    },
    tiara: {
      ...ON_HEAD,
      at: [glass.HEAD_X, -glass.HEAD_HIGH - 3],
      hops: 0.3,
      glass: glass.tiara,
    },
    weight: {
      ...ON_HEAD,
      at: [glass.HEAD_X, -glass.HEAD_HIGH - 6],
      hops: 0.3,
      glass: glass.weight,
    },
    eyes: {
      ...ON_HEAD,
      at: [glass.HEAD_X + 8, -62],
      blinks: true,
      looks: glass.eyes,
      wears: byAttack(eyesOf),
    },
    farBrow: { ...ON_HEAD, at: [29, -84], hops: 0.25, glass: glass.brow },
    nearBrow: { ...ON_HEAD, at: [72, -84], hops: 0.25, glass: glass.brow },
    lip: { ...ON_HEAD, at: [glass.HEAD_X + 8, -6], glass: glass.lip },
    flash: {
      ...ON_HEAD,
      light: "#aef8ea",
      shine: 0.8,
      at: [glass.HEAD_X, -glass.HEAD_HIGH - 11],
      ...onlyIf(glass.flash, (foe) => flashOf(foe).wide > -1),
    },
    frontArm: {
      ...ON_BODY,
      at: [SHOULDER.x, SHOULDER.y],
      points: DOWN,
      glass: glass.upperArm,
    },
    frontFore: {
      on: "frontArm",
      at: [0, glass.ELBOW],
      points: DOWN,
      late: 0.18,
      glass: glass.foreArm,
    },
    frontHand: {
      on: "frontFore",
      at: [0, glass.WRIST],
      points: DOWN,
      late: 0.35,
      looks: glass.hands,
      wears: byAttack(handOf),
    },
  },
  poses,
  acts: actOf,
  stirs({ foe, time, walked, ahead, down }) {
    const { mood, attack, moodSteps, isAlone } = foe
    const does = mood === "idle" ? actOf(foe) : ""
    const lean = leanOf(foe)
    const isWalking = mood === "idle" && Math.abs(ahead) > 0.5
    const pace = walked / 21
    const isSounding = isSinging(foe)
    const isShouting = attack === "quarrel"
    const isStuck = attack === "dive" && mood === "windup"
    const isLying = mood === "rest" && lean > 1.4

    // Her voice shakes all of her, and her tongue most of all.
    const trill = isSounding ? Math.sin(time * 1.15) : 0
    const shout = isShouting ? Math.sin(time * 0.62 + 2) : 0
    const breath = Math.sin(time / 24)
    // She goes from hip to hip, and carries her head as if there were a book on it.
    const round = turnsRound(foe)
    const hip = isWalking ? Math.sin(pace) : 0
    const bounce = isWalking ? Math.abs(Math.cos(pace)) * 14 : 0
    const steps = isWalking ? 26 : 0
    /** She hums on after she has come down on her point, as a fork does. */
    const hum =
      mood === "rest" && attack === "dive"
        ? Math.sin(moodSteps * 1.1) * 0.07 * Math.exp(-moodSteps / 20)
        : 0
    const part =
      mood === "windup" ? moodSteps / (moodSteps + stepsToStrike(foe)) : 0
    /** As she holds her breath, all of her strains, more and more. */
    const strains = Math.sin(time * 1.7) * 0.011 * clamp01((part - 0.45) * 2.4)
    /** On her heels she can only just keep from going over. */
    const teeters =
      attack === "timber" && part > 0.45
        ? Math.sin(moodSteps * 0.33) * 0.03 * clamp01((1 - part) * 5)
        : 0
    const pants =
      mood === "rest" && !isLying && !isEnding(foe)
        ? Math.sin(moodSteps * 0.24)
        : 0
    const fans =
      mood === "rest" && ["scale", "yodel", "pant", "umbrella"].includes(attack)
        ? Math.sin(moodSteps * 0.55)
        : 0
    const kick = isStuck || isLying ? Math.sin(moodSteps * 0.42) : 0
    /** All the way along the ceiling: whichever note she points at comes loose. */
    const conducts =
      attack === "scale" && mood === "strike" ? conductsAt(foe) : 0
    const rains =
      attack === "umbrella" && mood === "strike"
        ? Math.sin(moodSteps * 0.5) * 0.3
        : 0
    const isWaiting =
      attack === "entrance" &&
      moodSteps > OPENS[2] + 13 &&
      moodSteps < ENTRANCE.waits
    const taps = isWaiting ? Math.max(0, Math.sin(time * 0.35)) : 0
    const sobs =
      attack === "grief" && moodSteps > 16 && moodSteps < 74
        ? Math.sin(moodSteps * 0.5)
        : 0
    const pats = does === "pats" ? Math.sin(time * 0.3) * 0.12 : 0
    const hums = does === "hums" ? Math.sin(time * 0.16) * 12 : 0
    const tugs =
      attack === "dive" && mood === "rest" && moodSteps > 34
        ? Math.max(0, Math.sin(moodSteps * 0.3)) * 12
        : 0
    const wriggles =
      attack === "knot" && mood === "rest" ? Math.sin(moodSteps * 0.45) : 0
    /** Tin on stone: her head springs up again, twice. */
    const bounces = isLying
      ? Math.abs(Math.sin(moodSteps * 0.3)) * 0.22 * Math.exp(-moodSteps / 9)
      : 0
    const { falls, flies } = smearsOf(foe, down)
    const voice = voiceOf(foe, time)
    const crowned = isAlone
      ? attack === "grief"
        ? clamp01((moodSteps - CROWNED.from) / (CROWNED.until - CROWNED.from))
        : 1
      : 0

    return {
      all: {
        wide: round.wide,
        turn:
          lean +
          teeters +
          strains +
          hum +
          wriggles * 0.12 +
          (isShouting ? swats(moodSteps) : 0),
        x: (-HALF_HEIGHT * Math.sin(lean)) / SCALE,
        y: (-HALF_WIDTH * Math.sin(lean)) / SCALE,
      },
      hips: {
        turn: hip * 0.13,
        x: hip * 11,
        y: -bounce - tugs,
      },
      sleeve: { turn: hip * -0.12 },
      body: {
        turn:
          hip * -0.25 +
          trill * 0.008 -
          round.swings * 0.14 -
          (isWalking ? 0.05 : 0) -
          wriggles * 0.14,
        y: -breath * 2 - pants * 11 - hums - trill * 2,
        x: hip * -11,
      },
      head: {
        // It stays upright, whatever is below it.
        turn:
          hip * 0.13 +
          round.swings * 0.24 +
          trill * 0.022 +
          shout * -0.12 +
          breath * 0.006 +
          sobs * 0.08 +
          pants * -0.06 -
          bounces,
        y: pants * 4,
      },
      voice: sized(voice),
      throat: { tall: trill * 0.03 },
      farBrow: { y: trill * 1.5 + shout * 2 },
      nearBrow: { y: trill * 1.5 - shout * 2 },
      tiara: sized(crowned < 1 ? 1 : 0),
      weight: {
        ...sized(crowned > 0 ? 1 : 0),
        y: (1 - crowned ** 2) * -150 - thrownUp(foe) * 64,
        turn: 0.12 + thrownUp(foe) * 0.5,
      },
      flash: flashOf(foe),
      backLeg: {
        tall: (bounce - Math.max(0, -Math.sin(pace)) * steps) / glass.LEG,
        turn: isWalking ? Math.cos(pace) * 0.42 : kick * 0.4,
      },
      frontLeg: {
        tall: (bounce - Math.max(0, Math.sin(pace)) * steps) / glass.LEG,
        turn: isWalking ? Math.cos(pace) * -0.42 : kick * -0.4 - taps * 0.25,
      },
      frontArm: {
        turn:
          conducts +
          rains +
          hip * 0.16 +
          pats +
          teeters * 2 +
          wriggles * 0.1 +
          trill * 0.02,
      },
      frontFore: {
        turn: shout * 0.5 + conducts * 0.5 + breath * 0.03 + fans * 0.35,
      },
      frontHand: { turn: fans * 0.5 + rains },
      backArm: {
        turn: -rains - hip * 0.3 - teeters * 6 + trill * 0.02 + kick * 0.05,
      },
      backFore: { turn: -rains },
      sweep: sized(falls),
      streaks: {
        y: flies > 0 ? -330 : -30,
        wide: Math.abs(flies) - 1,
        tall: flies - 1,
      },
    }
  },
  splinters: [
    glass.TIN,
    glass.GOLD,
    "#d8ecf6",
    glass.VIOLET,
    glass.TIN,
    "#ffe08a",
  ],
}
