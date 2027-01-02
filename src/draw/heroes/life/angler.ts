import { clamp } from "@/src/sim/between"
import type { Glass } from "../../glass/paintPart"
import { gladEyes, twoEyes } from "./faces"
import { add, arm, fade, hop, isCutting, ring } from "./acting"
import { type Life, tiltOf } from "./life"
import type { Loose } from "./loose"

/*
 * Small, and under a boat that is far too large. The boat does all a little later than who
 * carries it: it comes down over the eyes, and is pushed up again.
 */

/** So long the boat takes to slip down, until a hand shoves it up. */
const SLIPS_EVERY = 250
const slipOf = (still: number) => (still < 30 ? 0 : still % SLIPS_EVERY)
const SHOVED_AT = 150
/** At the end the boat has closed over its eyes like a lid. */
const LID = 15

export const anglerLife: Life = () => ({
  weight: {
    knees: 7,
    nods: 0.6,
    head: 1,
    hand: 1,
    grip: { stiffness: 0.34, damping: 0.68 },
    swings: 0.5,
    brakes: 13,
    turns: "on its heels",
    rocks: 0.8,
    thrown: 1,
    lastWord: { farHandY: -40, farHandX: -8 },
  },
  own(pose, moment) {
    const { key, at, time, still, rise, top, fall, aired } = moment
    const { sinceHurt, sinceWon, stride, run } = moment
    if (/^(idle|tired|run|land|load|lug)$/.test(key)) {
      const { sinceLand, hard } = moment
      add(pose, {
        hatY: 15 * (0.3 + 0.7 * hard) * hop(sinceLand, 0, 16),
        hatTurn: -0.06 * hop(sinceLand, 10, 24),
      })
    }
    if (key === "idle") {
      const now = slipOf(still)
      const slips = clamp((now - 50) / 88, 0, 1) ** 1.6
      const isUp = now >= SHOVED_AT
      const since = now - SHOVED_AT
      const hand = hop(now, SHOVED_AT - 16, SHOVED_AT + 26)
      add(pose, {
        hatTurn: isUp
          ? -0.1 * ring(since, 40, 0.28)
          : 0.11 * slips + 0.03 * Math.sin(time * 0.06 - 1.2),
        hatY: isUp ? -12 * ring(since, 40, 0.28) : 15 * slips,
      })
      add(
        pose,
        { farHandX: -8, farHandY: -92, tall: 0.05, helmTurn: -0.07 },
        hand,
      )
    }
    if (key === "run" || key === "lug") {
      const swing = Math.sin(stride)
      const beat = Math.cos(stride * 2)
      add(pose, {
        lean: 0.045 * swing,
        bodyX: 3 * swing,
        tall: 0.04 * beat,
        helmX: 5 * Math.sin(stride * 2 - 0.9),
        hatY: 3.5 * Math.cos(stride * 2 - 1.4),
        hatTurn: 0.05 * Math.sin(stride - 1.5),
        nearLegY: -6 * Math.max(0, Math.cos(stride)),
        farLegY: -6 * Math.max(0, -Math.cos(stride)),
      })
    }
    if (key === "air") {
      // It swims: out of the water, over a wave, and down again.
      const kicks = Math.sin(aired * 0.75)
      add(pose, {
        tall: 0.05 * rise - 0.05 * top,
        lean: 0.06 * rise - 0.06 * top,
        bodyY: 4 * top,
        hatY: 10 * rise - 9 * fall,
        hatTurn: 0.08 * rise - 0.12 * fall,
        helmTurn: -0.12 * rise + 0.08 * fall,
        nearLegX: 7 * top,
        nearLegY: -15 * top,
        nearLegTurn: 0.3 * rise - 0.95 * top + 0.5 * kicks * fall,
        farLegX: -2 * top,
        farLegY: -13 * top,
        farLegTurn: 0.45 * rise + 0.6 * top - 0.5 * kicks * fall,
        farHandX: -10 * top,
        farHandY: 26 * rise - 20 * top,
        ...arm(-4 * rise + 8 * top, -8 * top - 10 * fall, -0.25 * fall),
      })
    }
    if (key === "plunge" || key === "scoop") {
      const flutters = Math.sin(at * 1.2)
      add(pose, {
        nearLegTurn: 0.4 * flutters,
        farLegTurn: -0.4 * flutters,
        hatY: 6 * fade(at, 6),
      })
    }
    if (key === "surface") {
      add(pose, {
        hatY: -14 * hop(at, 0, 12),
        nearLegTurn: -0.5 * hop(at, 1, 10),
        farLegTurn: 0.5 * hop(at, 1, 10),
      })
    }
    if (key === "hurt") {
      // The boat comes down over it, and then it is up in the air without it.
      const flails = Math.sin(at * 1) * hop(at, 0, 20)
      add(pose, {
        hatY: 10 * fade(at, 6) - 20 * hop(at, 4, 20),
        hatTurn: -0.25 * hop(at, 3, 20),
        helmTurn: 0.1 * fade(at, 5) - 0.25 * hop(at, 4, 18),
        farHandX: 14 * flails,
        farHandY: -40 * hop(at, 1, 16) + 18 * flails,
        ...arm(6 * flails, -16 * hop(at, 2, 16), -0.35 * hop(at, 2, 16)),
        nearLegTurn: 0.65 * flails,
        farLegTurn: -0.65 * flails,
      })
    }
    // It looks out from under there, first with one eye.
    if (key !== "hurt" && sinceHurt < 60) {
      add(pose, {
        hatY: 11 * hop(sinceHurt, 8, 62),
        hatTurn: 0.12 * Math.sin(sinceHurt * 0.5) * fade(sinceHurt - 14, 46),
      })
    }
    if (key.startsWith("windup")) {
      add(pose, { hatTurn: -0.08 * hop(at, 0, 8), hatY: 3 })
    }
    if (isCutting(key)) {
      // The boat is still where it was, and then it goes too far.
      add(pose, {
        hatTurn: -0.2 * ring(at, 9, 0.7),
        hatY: -7 * ring(at, 9, 0.7),
      })
    }
    if (key.startsWith("recovery")) {
      add(pose, {
        bodyTurn: 0.1 * ring(at, 12, 0.35),
        hatTurn: 0.14 * ring(at, 15, 0.38),
        hatY: 7 * ring(at, 14, 0.4),
        helmTurn: 0.08 * ring(at - 2, 12, 0.35),
      })
    }
    if (key.startsWith("throw")) {
      add(pose, {
        bodyTurn: 0.12 * ring(at - 2, 14, 0.4),
        hatTurn: 0.16 * ring(at - 3, 16, 0.42),
        farHandY: -14 * hop(at, 0, 12),
      })
    }
    if (key === "slam") {
      add(pose, {
        bodyY: 8 * ring(at, 12, 0.5),
        hatY: 15 * hop(at, 0, 9) - 9 * hop(at, 9, 15),
        helmY: 7 * ring(at - 1, 12, 0.45),
        farHandY: -24 * ring(at - 2, 13, 0.4),
      })
    }
    if (key === "proud") {
      // It was this big. No, this big.
      const wide = hop(sinceWon, 34, 78)
      add(pose, {
        y: -12 * Math.abs(Math.sin(sinceWon * 0.2)) * fade(sinceWon, 50),
        hatY: -7 * Math.abs(Math.sin(sinceWon * 0.2 - 0.7)),
        hatTurn: 0.07 * Math.sin(sinceWon * 0.2),
        farHandX: -18 * wide,
        ...arm(14 * wide, 0, 0.2 * wide),
      })
    }
    if (run.ending === "fallen") {
      const lid = clamp((run.endingSteps - 28) / 8, 0, 1)
      add(pose, {
        hatY: -18 * hop(run.endingSteps, 4, 28) + LID * lid,
        hatTurn: 0.1 * ring(run.endingSteps - 30, 30, 0.35) * lid,
      })
    }
  },
  face({ key, run, sinceHurt, sinceWon, aired, fall, still, time }) {
    if (run.ending === "fallen" || key === "hurt") return null
    if (sinceHurt < 46) return "sore"
    if (run.ending || (sinceWon < 90 && run.hero.move === "free")) return "glad"
    if (fall === 1 && aired > 34) return "wide"
    if (key === "surface") return "wide"
    if (key !== "idle") return null
    const now = slipOf(still)
    // It looks up at what is coming down there, and then in surprise at the world.
    if (now > SHOVED_AT - 6 && now < SHOVED_AT + 30) return "wide"
    return time % 260 < 9 ? "sore" : null
  },
})

const EYES = { apart: 15, y: -2, size: 10.6, color: "#ff9e1a", high: "#fff8c0" }
export const anglerFaces = {
  glad: gladEyes({ ...EYES, size: 11.5 }),
  sore: twoEyes(EYES, "shut", "calm"),
  wide: twoEyes(EYES, "wide", "wide"),
}

/** What grew under the boat is never dry, and waves as it did in the water. */
export const looseOnAngler = (beard: Glass): Loose[] => [
  {
    glass: beard,
    on: "helm",
    x: 2,
    y: -10,
    stiffness: 0.15,
    damping: 0.82,
    hangs(moment, pose) {
      const { ahead, down, time, rise } = moment
      const wind = Math.min(1, Math.hypot(ahead, down) / 12)
      return {
        slant:
          tiltOf(moment, pose) * 0.5 -
          clamp(ahead * 0.035, -0.4, 0.4) +
          Math.sin(time * (0.055 + wind * 0.3)) * (0.07 + wind * 0.09),
        wide: 1 + 0.1 * Math.min(1, Math.max(0, down) / 12) - 0.06 * rise,
      }
    },
  },
]
