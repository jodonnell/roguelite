import { FLINGS_AT, OPEN_AT, TELLS_AT } from "@/src/sim/foes/skylurk"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import { beats, breath, click, creak, flap, knock } from "../materials"
import { bell, noise, tone } from "../synth"
import type { FoeVoice } from "./voice"

const [FLINGS, OPENS, TELLS] = [FLINGS_AT, OPEN_AT, TELLS_AT].map(
  (steps) => steps / STEPS_PER_SECOND,
)

/** A skylight: old hinges, a night that hums, and two shutters that clap. */
export const skylurk: Partial<FoeVoice> = {
  idle(synth, { beat }) {
    if (beat % 6 !== 3) return
    creak(synth, { from: 210, to: 260, attack: 0.08, length: 0.1, loud: 0.1 })
  },
  // All of it is heard when it is seen: see `FLINGS_AT` and what follows that.
  windup(synth) {
    // It starts.
    knock(synth, { pitch: 620, loud: 0.3 })
    tone(synth, { from: 520, to: 880, attack: 0.01, length: 0.07, loud: 0.1 })
    // It presses them shut, and can hardly hold them.
    const pressed = { after: 0.15, attack: FLINGS - 0.2, length: 0.05 }
    creak(synth, { from: 130, to: 330, loud: 0.4, ...pressed })
    // They fly open against the wall.
    for (const after of [0, 0.05]) {
      knock(synth, { pitch: 190, loud: 0.5, after: FLINGS + 0.08 + after })
    }
    flap(synth, { pitch: 900, loud: 0.45, after: FLINGS, length: 0.16 })
    // The sky comes in, higher and higher.
    const lasts = TELLS - OPENS
    const rises = { after: OPENS, attack: lasts * 0.8, length: lasts * 0.2 }
    breath(synth, { from: 380, to: 1900, loud: 0.28, ...rises })
    const wobble = { rate: 5, depth: 9 }
    tone(synth, { from: 262, to: 784, loud: 0.16, wobble, ...rises })
    tone(synth, { from: 393, to: 1175, loud: 0.07, wobble, ...rises })
    // Its wings beat.
    for (const after of beats(4, lasts)) {
      flap(synth, {
        pitch: 520,
        loud: 0.16,
        after: OPENS + after,
        length: 0.14,
      })
    }
    // It cocks them back: two hard clicks and no more air. Now!
    for (const after of [0, 0.09]) {
      click(synth, {
        pitch: 1250 + after * 4000,
        loud: 0.4,
        after: TELLS + after,
      })
    }
    creak(synth, {
      from: 300,
      to: 640,
      attack: 0.2,
      length: 0.05,
      loud: 0.35,
      after: TELLS,
    })
  },
  strike(synth) {
    flap(synth, { pitch: 1500, loud: 0.5, length: 0.06 })
    for (const [after, pitch] of [
      [0.03, 260],
      [0.05, 130],
      [0.14, 300],
    ] as const) {
      const loud = after < 0.1 ? 0.6 : 0.25
      knock(synth, { pitch, loud, after, length: 0.12 })
    }
    const claps = { q: 0.6, attack: 0.002, length: 0.07, loud: 0.5 }
    noise(synth, { from: 1300, after: 0.03, ...claps })
  },
  rest(synth, { attack }) {
    creak(synth, { from: 300, to: 180, after: 0.2, length: 0.25, loud: 0.2 })
    // It swings on its cords, less and less.
    for (const after of [0.75, 1.35]) {
      creak(synth, { from: 220, to: 170, after, length: 0.18, loud: 0.1 })
    }
    if (attack !== "poked") return
    const wobble = { rate: 7, depth: 30 }
    const ow = { after: 0.04, attack: 0.02, length: 0.4, loud: 0.2, wobble }
    tone(synth, { type: "triangle", from: 880, to: 330, ...ow })
  },
  hit(synth) {
    knock(synth, { pitch: 330, loud: 0.4 })
    creak(synth, { from: 260, to: 200, attack: 0.01, length: 0.06, loud: 0.16 })
  },
  fell(synth) {
    // The moon gets away.
    const goes = { after: 0.1, attack: 0.05, length: 0.45, loud: 0.12 }
    tone(synth, {
      from: 392,
      to: 1568,
      wobble: { rate: 6, depth: 14 },
      ...goes,
    })
    bell(synth, { pitch: 1046, length: 0.4, loud: 0.12, after: 0.45 })
  },
  antics: {
    blinks(synth) {
      noise(synth, {
        from: 900,
        q: 0.8,
        attack: 0.002,
        length: 0.05,
        loud: 0.4,
      })
    },
  },
}
