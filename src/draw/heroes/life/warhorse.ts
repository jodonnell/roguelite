import { clamp } from "@/src/sim/between"
import { isKicking } from "@/src/sim/heroes/styles/warhorse"
import { line, round, spot } from "../../glass/brush"
import type { Glass, Shape } from "../../glass/paintPart"
import { gladEyes, twoEyes } from "./faces"
import { add, arm, fade, hop, isCutting, ring } from "./acting"
import { type Life, tiltOf } from "./life"
import type { Loose } from "./loose"
import {
  COAT,
  COAT_DEEP,
  COAT_LIGHT,
  CREAM,
  CREAM_DEEP,
  CREAM_LIGHT,
  DARK_COAT,
  EYE,
} from "../warhorseColors"

/*
 * It is heavy, proud, and a horse: its ears say all that it thinks, its mane comes late,
 * and its hooves are never still.
 */

/** So often it gets restless: it snorts, and then shifts its weight and taps a hoof. */
const RESTLESS_EVERY = 230
const restless = (still: number) =>
  still < RESTLESS_EVERY / 3 ? 0 : still % RESTLESS_EVERY

/** Here its free hand is a foreleg, which it stands on. */
const ON_ALL_FOUR = /^(gallop|leap|drop|wheel|rear|digIn|stamp)/

export const warhorseLife: Life = () => ({
  weight: {
    knees: 9,
    nods: 0.55,
    head: 1,
    hand: 1,
    grip: { stiffness: 0.34, damping: 0.68 },
    swings: 0.5,
    brakes: 10,
    turns: "on its heels",
    rocks: 0,
    thrown: 1,
    lastWord: { farHandY: -34, nearLegTurn: -0.5 },
    isOnAllFour: (key) => ON_ALL_FOUR.test(key),
  },
  own(pose, moment) {
    const { key, at, time, still, rise, top, fall, aired } = moment
    const { sinceHurt, sinceWon, stride } = moment
    if (key === "idle" || key === "tired") {
      const now = restless(still)
      // A snort: its chin goes to its breast, and up it flies.
      const snort = hop(now, 20, 36)
      const toss = hop(now, 32, 58)
      const shifts = hop(now, 100, 190)
      const taps = Math.max(0, Math.sin((now - 112) * 0.3)) * hop(now, 108, 156)
      add(pose, {
        helmTurn: 0.2 * snort - 0.2 * toss + 0.03 * Math.sin(time * 0.021),
        helmY: 5 * snort - 5 * toss,
        bodyY: 4 * snort,
        bodyX: -5 * shifts,
        bodyTurn: -0.05 * shifts + 0.035 * Math.sin(time * 0.05 - 0.6),
        nearLegX: 7 * taps,
        nearLegY: -15 * taps,
        nearLegTurn: -0.5 * taps,
        farHandY: -5 * toss,
        ...arm(0, -3 * toss, 0.07 * toss),
      })
    }
    if (key === "run" || key === "trot") {
      // All its weight comes down with each hoof, and its neck pumps along.
      const beat = Math.cos(stride * 2)
      add(pose, {
        tall: 0.035 * beat,
        bodyTurn: 0.05 + 0.03 * Math.sin(stride * 2),
        helmY: 3 * beat,
        helmX: 5,
        nearLegY: -4 * Math.max(0, Math.cos(stride)),
        farLegY: -4 * Math.max(0, -Math.cos(stride)),
      })
    }
    if (key === "air") {
      const gallops = Math.sin(aired * 0.55)
      add(pose, {
        lean: -0.07 * rise + 0.06 * fall,
        bodyY: 5 * top,
        helmTurn: -0.16 * rise + 0.12 * top + 0.24 * fall,
        helmX: 7 * fall,
        // It tucks them in, and then it gallops on nothing.
        nearLegX: 5 * top + 5 * gallops * fall,
        nearLegY: -14 * top - 2 * fall,
        nearLegTurn: 0.2 * rise - 1 * top + gallops * 0.55 * fall,
        farLegX: 6 * top,
        farLegY: -11 * top,
        farLegTurn: 0.25 * rise - 0.8 * top - gallops * 0.55 * fall,
        farHandX: 14 * top,
        farHandY: 20 * top + gallops * 16 * fall,
        ...arm(0, -5 * top + 6 * rise, 0.12 * rise - 0.14 * fall),
      })
    }
    if (key === "dash" || key === "shy" || key === "stumble") {
      const paws = Math.sin(at * 0.9)
      add(pose, {
        helmTurn: -0.34 * fade(at, 7) + 0.1 * paws * fade(at, 16),
        farHandX: 10 * paws,
        farHandY: -14 * paws,
        ...arm(-5 * paws, 8 * paws, 0.1 * paws),
        nearLegTurn: 0.35 * paws,
        farLegTurn: -0.35 * paws,
        hatTurn: -0.2 * fade(at, 8),
      })
    }
    if (key === "hurt") {
      // Its head snaps back, and then all four look for the floor.
      const snaps = fade(at, 8)
      const flails = Math.sin(at * 0.95) * hop(at, 1, 18)
      add(pose, {
        helmTurn: -0.3 * snaps + 0.5 * hop(at, 6, 18),
        helmX: -7 * snaps,
        bodyTurn: 0.14 * hop(at, 3, 16),
        farHandX: 16 * flails,
        farHandY: -34 * hop(at, 1, 14) + 20 * flails,
        ...arm(8 * flails, -14 * hop(at, 2, 15), 0.35 * hop(at, 2, 16)),
        nearLegTurn: 0.6 * flails,
        farLegTurn: -0.6 * flails,
        hatTurn: -0.35 * snaps,
      })
    }
    // It shakes it off, as a horse does, from the nose to the plume.
    if (key !== "hurt" && sinceHurt < 60) {
      const shakes = Math.sin(sinceHurt * 0.75) * hop(sinceHurt, 18, 48)
      add(pose, { helmTurn: 0.1 * shakes, hatTurn: 0.22 * shakes })
    }
    if (key.startsWith("windup")) {
      add(pose, { helmY: 4 * hop(at, 0, 9), bodyY: 3 * hop(at, 0, 9) })
    }
    if (isCutting(key)) {
      add(pose, { helmTurn: 0.12 * ring(at, 7) })
    }
    if (key.startsWith("recovery")) {
      add(pose, {
        bodyTurn: 0.1 * ring(at, 13, 0.3),
        helmTurn: 0.12 * ring(at - 2, 12, 0.35),
        bodyY: 5 * hop(at, 0, 9),
      })
    }
    if (key === "slam") {
      add(pose, {
        bodyY: 9 * ring(at, 12, 0.5),
        helmY: 13 * ring(at - 1, 13, 0.45),
        helmTurn: 0.24 * ring(at - 1, 13, 0.45),
        farHandY: -24 * ring(at - 2, 13, 0.4),
      })
    }
    if (key === "proud" || key === "cheering") {
      const neighs = Math.sin(sinceWon * 0.55) * hop(sinceWon, 6, 66)
      add(pose, {
        helmTurn: -0.12 * hop(sinceWon, 4, 70) + 0.07 * neighs,
        hatTurn: 0.15 * neighs,
      })
    }
  },
  face({ key, run, sinceHurt, sinceWon, aired, fall, still }) {
    if (key === "hurt" || run.ending === "fallen") return "cries"
    if (key === "shy" || key === "stumble" || key === "skid") return "wide"
    if (sinceHurt < 46) return "sore"
    if (run.ending || (sinceWon < 90 && run.hero.move === "free")) return "glad"
    if (fall === 1 && aired > 34) return "wide"
    const now = restless(still)
    return key === "idle" && now > 18 && now < 36 ? "sore" : null
  },
})

const EYES = { apart: 11, y: 0, size: 7, color: EYE, high: "#c8f8ff" }
/** All that it can bite with, when it laughs. */
const grin: Shape[] = [
  {
    points: [21, 43, 36, 49, 52, 49, 66, 42, 65, 54, 54, 62, 38, 62, 26, 54],
    colors: [CREAM],
    light: 1.25,
    outer: 3.2,
    painted: {
      deep: CREAM_DEEP,
      high: CREAM_LIGHT,
      strokes: [
        line([25, 50, 38, 55.5, 54, 55.5, 65, 49], 1.8, { strength: 0.8 }),
        ...[34, 42, 50, 58].map((x) =>
          line([x, 47, x, 62], 1.6, { strength: 0.7 }),
        ),
      ],
    },
  },
]
/** Its mouth is open, and something is heard from there. */
const cry: Shape[] = [
  {
    points: [27, 43, 44, 48, 64, 43, 67, 56, 58, 69, 42, 70, 31, 58],
    colors: ["#5a1a3a"],
    light: 0.75,
    outer: 3.2,
    painted: {
      deep: "#2a0c30",
      high: "#c04a70",
      strokes: [
        spot([33, 46, 44, 50, 62, 46, 62, 51, 46, 55, 35, 51], CREAM),
        spot(round(49, 64, 9, 4), "#f07a8a", { strength: 0.7 }),
      ],
    },
  },
]
export const horseFaces = {
  glad: [...gladEyes({ ...EYES, size: 7.6 }), ...grin],
  sore: twoEyes(EYES, "angry", "shut"),
  wide: twoEyes({ ...EYES, size: 7.6 }, "wide", "wide"),
  cries: [...twoEyes(EYES, "shut", "shut"), ...cry],
}

/** Its legs are short, but not while it kicks: then they are as long as the way. */
const thighOf = (coat: string): Glass => [
  {
    points: [
      -9, -74, 8, -74, 15, -40, 14, -6, 12, 16, -12, 16, -15, -6, -15, -40,
    ],
    colors: [coat],
    outer: 4.5,
    painted: {
      deep: COAT_DEEP,
      high: COAT_LIGHT,
      round: 10,
      strokes: [
        line([-5, -66, -7, -30, -5, 8], 2, { strength: 0.5 }),
        line([5, -66, 7, -30, 5, 8], 2, { strength: 0.5 }),
      ],
    },
  },
]
const THIGHS = { farLeg: thighOf(DARK_COAT), nearLeg: thighOf(COAT) }

type Own = Readonly<Record<"farEar" | "mane" | "nearEar", Glass>>
const FLICKS_EVERY = 97
/** How far its ears are laid back: 1 in a fight, and up again for what it hears. */
const earsOf = (key: string, sinceHurt: number) => {
  if (key === "hurt" || key === "flung" || sinceHurt < 30) return 1
  if (/^(cut|windup|dash|plunge|stamp|shy|joust|skid)/.test(key)) return 0.8
  return /^(gallop|rear|leap|drop)/.test(key) ? 0.6 : 0
}
const ear = (glass: Glass, x: number, y: number, late: number): Loose => ({
  glass,
  on: "helm",
  x,
  y,
  isBehind: late > 0,
  stiffness: 0.4,
  damping: 0.66,
  hangs({ key, time, sinceHurt, sinceWon, down, ahead }) {
    const since = (time + late * 41) % FLICKS_EVERY
    const flick = key === "idle" ? hop(since, 0, 9) - hop(since, 9, 16) : 0
    const wags = sinceWon < 80 ? Math.sin(sinceWon * 0.6 + late * 2) * 0.16 : 0
    const wind = clamp(ahead * 0.018 - down * 0.02, -0.3, 0.3)
    return {
      turn: -0.72 * earsOf(key, sinceHurt) - 0.3 * flick + wags - wind,
    }
  },
})

/** Ears that say what it thinks, a mane in the wind, and long legs for a kick. */
export const looseOnHorse = ({ farEar, mane, nearEar }: Own): Loose[] => [
  ear(farEar, 28, -88, 1),
  {
    glass: mane,
    on: "helm",
    x: -12,
    y: -90,
    stiffness: 0.16,
    damping: 0.8,
    hangs(moment, pose) {
      const { ahead, down, time } = moment
      const wind = Math.min(1, Math.hypot(ahead, down) / 12)
      const ripple = Math.sin(time * (0.06 + wind * 0.34))
      const tilt = tiltOf(moment, pose)
      const blown = ahead * 0.02 + down * 0.017
      return {
        turn: clamp(blown - tilt * 0.45, -0.22, 0.5),
        slant: -(0.035 + wind * 0.07) * ripple - clamp(blown, -0.1, 0.22),
      }
    },
  },
  ear(nearEar, -12, -88, 0),
  ...(["farLeg", "nearLeg"] as const).map((on): Loose => ({
    glass: THIGHS[on],
    on,
    x: 4,
    y: 20,
    isBehind: true,
    hangs: () => ({}),
    isShown: ({ key, run }) => isCutting(key) && isKicking(run),
  })),
]
