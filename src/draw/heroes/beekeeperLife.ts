import { clamp } from "@/src/sim/between"
import { line, wash } from "../glass/brush"
import type { Glass, Shape } from "../glass/paintPart"
import { gladEyes, twoEyes } from "./gladEyes"
import {
  arm,
  fade,
  hump,
  isCutting,
  landing,
  lastWord,
  type Life,
  ring,
  stopping,
  tiltOf,
  times,
  tumbling,
  turning,
} from "./life"
import type { Loose } from "./loose"

/*
 * Round, warm and never in a hurry, with a hive on her back that is heavier than she is. It
 * pulls her over at each stop, and her skirt and her veil come after.
 */

/** What she does while nobody wants anything of her, one after the other. */
const PASSES_TIME_EVERY = 280
const passing = (still: number) => (still < 40 ? 0 : still % PASSES_TIME_EVERY)

export const beekeeperLife: Life = {
  acts(moment) {
    const { key, at, time, still, rise, top, fall, aired } = moment
    const { sinceHurt, sinceWon, stride, run } = moment
    const acts = [
      landing(moment, 1.1),
      stopping(moment, 1.2),
      turning(moment, 1),
      tumbling(moment),
      times(lastWord(moment), { farHandY: -34, farHandX: -6, hatY: -5 }),
    ]
    if (key === "idle" || key === "tired") {
      const now = passing(still)
      // A bee goes round her nose. She follows it with all of her head.
      const bee = hump(now, 50, 120)
      const way = now * 0.16
      // Then she taps her foot to what she hums, and last she sets her hat right.
      const taps =
        Math.max(0, Math.sin((now - 140) * 0.35)) * hump(now, 134, 200)
      const sets = hump(now, 212, 256)
      acts.push({
        helmTurn: 0.13 * Math.sin(way) * bee - 0.06 * sets,
        helmX: 6 * Math.cos(way) * bee,
        helmY: -3 * Math.sin(way * 2) * bee - 2 * taps,
        bodyX: 5 * Math.sin(time * 0.0275),
        bodyTurn: 0.03 * Math.sin(time * 0.0275) - 0.03 * taps,
        nearLegX: 4 * taps,
        nearLegTurn: -0.42 * taps,
        farHandX: -12 * sets,
        farHandY: -80 * sets,
        hatTurn: -0.16 * hump(now, 218, 236) + 0.1 * hump(now, 234, 254),
        hatY: -7 * sets,
      })
    }
    if (key === "run") {
      const swing = Math.sin(stride)
      const beat = Math.cos(stride * 2)
      acts.push({
        lean: 0.035 * swing,
        bodyX: 3.5 * swing,
        tall: 0.035 * beat,
        helmX: 4 * Math.sin(stride * 2 - 1),
        hatY: 2.5 * Math.cos(stride * 2 - 1.3),
        farHandY: -8 * Math.max(0, swing),
        nearLegY: -6 * Math.max(0, Math.cos(stride)),
        farLegY: -6 * Math.max(0, -Math.cos(stride)),
      })
    }
    if (key === "air") {
      const kicks = Math.sin(aired * 0.5)
      acts.push({
        tall: 0.05 * rise - 0.04 * top,
        // The hive is late on the way up, and pulls her back at the top.
        lean: 0.08 * rise - 0.12 * top,
        bodyY: 4 * top,
        helmTurn: -0.14 * rise + 0.08 * top + 0.14 * fall,
        hatY: 5 * rise - 6 * top - 9 * fall,
        hatTurn: -0.08 * fall,
        nearLegX: 8 * top,
        nearLegY: -15 * top,
        nearLegTurn: 0.25 * rise - 1 * top + 0.4 * kicks * fall,
        farLegX: 6 * top,
        farLegY: -12 * top,
        farLegTurn: 0.3 * rise - 0.5 * top - 0.4 * kicks * fall,
        farHandX: -14 * top,
        farHandY: 22 * rise - 18 * top,
        ...arm(-4 * rise + 6 * top, 8 * rise - 10 * top, 0.2 * rise),
      })
    }
    if (key === "dangling" || key === "dash") {
      // They have her by the collar, and all below it comes later.
      acts.push({
        lean: 0.16 * fade(at, 8) + 0.05 * Math.sin(at * 0.4),
        helmTurn: -0.2 * fade(at, 7),
        y: 3 * Math.sin(at * 0.5),
        hatTurn: -0.14 * fade(at, 9),
      })
    }
    if (key.startsWith("pointing")) {
      // She is there at once, and then the dipper swings out and she looks after it.
      const swings = at < 2 ? 0 : ring(at - 2, 11, 0.75)
      const eases = hump(at, 4, 16)
      acts.push({
        smear: fade(at, 3),
        ...arm(-9 * eases, 3 * swings, 0.13 * swings),
        bodyTurn: -0.05 * eases,
        lean: -0.05 * eases,
        helmTurn: 0.1 * swings - 0.06 * eases,
        hatTurn: -0.16 * ring(at, 10, 0.6),
        farHandY: 12 * swings,
      })
    }
    if (key === "flinging" || key === "down") {
      const swings = ring(at - 2, 12, 0.6)
      acts.push({
        smear: fade(at, 3),
        ...arm(0, 5 * swings, 0.16 * swings),
        helmTurn: 0.12 * swings,
        hatTurn: 0.16 * ring(at, 12, 0.5),
      })
    }
    if (key === "hurt") {
      // The hive has her, and she rows with both arms to get up from it.
      const rows = at * 0.7
      const much = hump(at, 0, 22)
      acts.push({
        lean: -0.12 * hump(at, 2, 14),
        helmTurn: 0.28 * fade(at, 6) - 0.14 * hump(at, 4, 18),
        hatY: -16 * hump(at, 1, 18),
        hatTurn: -0.3 * hump(at, 1, 18),
        farHandX: 24 * Math.cos(rows) * much,
        farHandY: 26 * Math.sin(rows) * much,
        ...arm(-12 * Math.cos(rows) * much, -12 * Math.sin(rows) * much),
        weaponTurn: 0.4 * Math.sin(rows) * much,
        nearLegTurn: 0.55 * Math.sin(rows) * much,
        farLegTurn: -0.55 * Math.sin(rows) * much,
      })
    }
    // Her hat comes down over her eyes, and up again.
    if (key !== "hurt" && sinceHurt < 54) {
      acts.push({
        hatY: 8 * hump(sinceHurt, 12, 54),
        hatTurn: 0.1 * hump(sinceHurt, 12, 54),
      })
    }
    if (isCutting(key)) {
      acts.push({
        smear: fade(at, 3),
        hatTurn: -0.18 * ring(at, 9, 0.7),
      })
    }
    if (key.startsWith("recovery")) {
      acts.push({
        bodyTurn: 0.1 * ring(at, 12, 0.35),
        hatTurn: 0.14 * ring(at, 14, 0.4),
      })
    }
    if (key === "slam") {
      // It sticks, and she pulls.
      acts.push({
        bodyY: 9 * ring(at, 12, 0.5),
        helmY: 8 * ring(at - 1, 12, 0.45),
        helmTurn: 0.16 * ring(at - 1, 12, 0.45),
        lean: -0.1 * hump(at, 7, 15),
        hatY: -8 * hump(at, 2, 12),
      })
    }
    if (key === "proud") {
      acts.push({
        hatTurn: 0.12 * Math.sin(sinceWon * 0.16 - 0.8),
        hatY: -6 * Math.abs(Math.sin(sinceWon * 0.16 - 0.6)),
        farHandY: -44 * hump(sinceWon, 30, 76),
      })
    }
    if (run.ending === "fallen") {
      const at = run.endingSteps
      acts.push({
        hatY: -14 * hump(at, 3, 26) - 5 * hump(at, 28, 40),
        hatTurn: -0.2 * hump(at, 3, 30),
      })
    }
    return acts
  },
  face({ key, run, sinceHurt, sinceWon, aired, fall, still }) {
    if (run.ending === "fallen" || key === "hurt") return null
    if (sinceHurt < 46) return "winces"
    if (run.ending || (sinceWon < 90 && run.hero.move === "free")) return "glad"
    if (fall === 1 && aired > 34) return "startled"
    const now = passing(still)
    if (key !== "idle") return null
    if (now > 50 && now < 116) return "startled"
    // She shuts her eyes as she hums.
    return now > 136 && now < 198 ? "hums" : null
  },
}

const EYES = {
  apart: 15,
  y: 0,
  size: 8.4,
  color: "#ffc43a",
  high: "#fff8c8",
  hasLash: true,
}
/** From one cheek to the other, and all of her teeth are her own. */
const laugh: Shape = {
  points: [-17, 17, -4, 23, 8, 23, 19, 17, 15, 29, 5, 35, -5, 35, -14, 29],
  colors: ["#6a1a34"],
  light: 0.8,
  outer: 2.6,
  painted: {
    deep: "#2a0c24",
    high: "#c04a50",
    strokes: [
      line([-12, 22, 1, 25.5, 14, 22], 4, { paint: "#fff6d8", strength: 1 }),
      wash([-6, 32, 1, 30, 8, 32], 5, 0.7, "#f07a70"),
    ],
  },
}
/** An "oh" as small as a bee. */
const oh: Shape = {
  points: [-4, 18, 4, 17, 8, 23, 4, 30, -4, 30, -8, 24],
  colors: ["#5a1a34"],
  light: 0.7,
  outer: 2.4,
  painted: { deep: "#2a0c24", high: "#c04a50" },
}
export const beekeeperFaces: Readonly<Record<string, Glass>> = {
  glad: [...gladEyes(EYES), laugh],
  hums: gladEyes(EYES),
  winces: twoEyes(EYES, "tired", "shut"),
  startled: [...twoEyes(EYES, "wide", "wide"), oh],
}

type Own = Readonly<Record<"veil" | "dress", Glass>>

/** Her veil is light, and her skirt with the jar on it is not. */
export const looseOnBeekeeper = ({ veil, dress }: Own): Loose[] => [
  {
    glass: veil,
    on: "helm",
    isBehind: true,
    x: 4,
    y: -50,
    stiffness: 0.14,
    damping: 0.83,
    hangs(moment, pose) {
      const { ahead, down, time } = moment
      const wind = Math.min(1, Math.hypot(ahead, down) / 11)
      return {
        slant:
          tiltOf(moment, pose) * 0.5 -
          clamp(ahead * 0.032, -0.3, 0.3) +
          Math.sin(time * (0.05 + wind * 0.28)) * (0.03 + wind * 0.06),
        wide: 1 + 0.09 * clamp(down / 12, -0.6, 1),
      }
    },
  },
  {
    glass: dress,
    on: "body",
    x: 0,
    y: -62,
    stiffness: 0.24,
    damping: 0.76,
    hangs(moment, pose) {
      const { ahead, down, stride, key } = moment
      const swings = key === "run" ? Math.sin(stride + 0.6) * 0.09 : 0
      return {
        slant:
          tiltOf(moment, pose, false) * 0.45 -
          clamp(ahead * 0.016, -0.22, 0.22) +
          swings,
        // It fills with air.
        wide: 1 + 0.13 * clamp(down / 13, -0.5, 1),
      }
    },
  },
]
