import {
  AIMED_STEPS,
  ATTACKS,
  type AttackName,
  HEAVES,
  HEAVE_STEPS,
  isAttack,
} from "@/src/sim/foes/tallboyarAttacks"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import {
  beats,
  boing,
  breath,
  creak,
  flap,
  jingle,
  knock,
  squeak,
  thump,
} from "../materials"
import { bar, bell, later, noise, type Synth, tone, vary } from "../synth"
import type { FoeVoice } from "./voice"

/** A voice from deep inside a chest of drawers, which has been shut for long. */
const grumble = (
  synth: Synth,
  from: number,
  to: number,
  { after = 0, length = 0.5, loud = 0.3 } = {},
) => {
  for (const [high, part] of [
    [1, 1],
    [1.5, 0.45],
  ] as const) {
    tone(synth, {
      type: "sawtooth",
      from: from * high,
      to: to * high,
      cutoff: 620,
      after,
      attack: 0.08,
      hold: length * 0.4,
      length: length * 0.6,
      wobble: { rate: 17, depth: from / 9 },
      loud: loud * part,
    })
  }
}

/** Wood that rattles in wood, faster and faster. */
const rattle = (synth: Synth, count: number, seconds: number, pitch: number) =>
  beats(count, seconds, 0.7).forEach((after, i) =>
    knock(synth, {
      pitch: pitch + (i % 2) * 70,
      after,
      loud: 0.34 + i * 0.012,
    }),
  )

/** The last sign, whatever he does: he gulps, and two of his teeth meet. */
const GULP = 0.2
const gulps = (synth: Synth, attack: AttackName) => {
  const after = ATTACKS[attack].windupSteps / STEPS_PER_SECOND - GULP
  tone(synth, { from: 150, to: 330, after, length: 0.1, loud: 0.5 })
  knock(synth, { pitch: 520, after: after + 0.09, loud: 0.5 })
  knock(synth, { pitch: 660, after: after + 0.15, loud: 0.5 })
}

/** A hand feels its way on soft fingers, stops with a start, and is drawn back. */
const reaches = (
  synth: Synth,
  attack: AttackName,
  { fingers, pitch }: Readonly<{ fingers: number; pitch: number }>,
) => {
  const { windupSteps } = ATTACKS[attack]
  const aimed = (windupSteps - AIMED_STEPS) / STEPS_PER_SECOND
  const stops = aimed - 0.17
  beats(fingers, stops, 0.9).forEach((after, i) =>
    flap(synth, {
      pitch: pitch + (i % 2) * 120,
      after,
      length: 0.09,
      loud: 0.36,
    }),
  )
  squeak(synth, {
    from: 420,
    to: 700,
    after: stops,
    attack: 0.03,
    length: 0.06,
    loud: 0.14,
  })
  const pull = { after: aimed, attack: 0.34, length: 0.08 }
  creak(synth, { from: 90, to: 210, ...pull, loud: 0.44 })
  breath(synth, { from: pitch, to: pitch * 3, ...pull, loud: 0.5 })
  return aimed
}

const WINDUPS = {
  wake(synth) {
    // One pair of knobs after the other, and then he clears his throat.
    beats(9, 1.1, 0.85).forEach((after, i) =>
      bar(synth, { pitch: 330 + i * 62, after, length: 0.08, loud: 0.16 }),
    )
    grumble(synth, 74, 98, { after: 1.15, length: 0.6, loud: 0.4 })
  },
  shuts(synth) {
    // A jaw that hasn't been opened for long, and all that rattles in it.
    knock(synth, { pitch: 300, loud: 0.4 })
    const opens = { after: 0.17, attack: 0.3, length: 0.16 }
    creak(synth, { from: 84, to: 190, ...opens, loud: 0.6 })
    breath(synth, { from: 260, to: 900, ...opens, loud: 0.36 })
    rattle(later(synth, 0.56), 8, 0.48, 320)
    gulps(synth, "shuts")
  },
  grabs(synth) {
    reaches(synth, "grabs", { fingers: 5, pitch: 400 })
    gulps(synth, "grabs")
  },
  claps(synth) {
    // One after the other, from both walls.
    reaches(synth, "claps", { fingers: 8, pitch: 360 })
    gulps(synth, "claps")
  },
  slaps(synth) {
    // His hand goes up, and there it stays.
    const aimed = reaches(synth, "slaps", { fingers: 5, pitch: 460 })
    flap(synth, { pitch: 620, after: aimed + 0.1, length: 0.16, loud: 0.4 })
    gulps(synth, "slaps")
  },
  leans(synth) {
    // Heave, and heave, and each of them goes lower.
    for (let i = 0; i < HEAVES; i += 1) {
      const after = (i * HEAVE_STEPS) / STEPS_PER_SECOND
      const low = { from: 104 - i * 10, to: 72 - i * 8 }
      creak(synth, { ...low, after, attack: 0.05, length: 0.15, loud: 0.64 })
      knock(synth, { pitch: 170 - i * 14, after, loud: 0.4 })
    }
    const strains = { after: 0.84, length: 0.46, loud: 0.34 }
    grumble(synth, 58, 92, strains)
    gulps(synth, "leans")
  },
} satisfies Record<AttackName | "wake", (synth: Synth) => void>

const STRIKES = {
  shuts(synth) {
    thump(synth, 62, 0.8, 0.22)
    knock(synth, { pitch: 190, loud: 0.8 })
    jingle(later(synth, 0.05), 3, 0.08)
  },
  grabs(synth) {
    noise(synth, {
      from: 380,
      to: 1200,
      attack: 0.3,
      length: 0.7,
      loud: 0.5,
      q: 0.8,
    })
  },
  claps(synth) {
    noise(synth, { from: 500, to: 1500, attack: 0.24, length: 0.1, loud: 0.5 })
  },
  slaps(synth) {
    noise(synth, { from: 1700, to: 500, attack: 0.1, length: 0.08, loud: 0.5 })
  },
  leans(synth) {
    thump(synth, 44, 0.9, 0.4, 0.05)
    rattle(later(synth, 0.06), 10, 0.3, 240)
  },
} satisfies Record<AttackName, (synth: Synth) => void>

/** What happens to him, beside his attacks. */
export const fallsOpen = {
  breaks(synth: Synth) {
    bell(synth, { pitch: 523, length: 0.5, loud: 0.3 })
    bell(later(synth, 0.07), { pitch: 784, length: 0.6, loud: 0.26 })
    // And up spring the drawers.
    for (const [i, after] of beats(7, 0.6).entries()) {
      knock(synth, { pitch: 200 + i * 44, after: 0.1 + after, loud: 0.44 })
    }
  },
  covers(synth: Synth) {
    bell(synth, { pitch: 440, length: 0.3, loud: 0.24 })
    flap(synth, { pitch: 500, after: 0.08, length: 0.2, loud: 0.5 })
  },
  gasps(synth: Synth) {
    knock(synth, { pitch: 150, loud: 0.7 })
    breath(synth, { from: 900, to: 300, attack: 0.05, length: 0.5, loud: 0.4 })
  },
  /** Two woolen hands that meet, and a third sound, as they can't let go. */
  knots(synth: Synth) {
    thump(synth, 92, 0.3, 0.6)
    flap(synth, { pitch: 300, length: 0.14, loud: 0.8 })
    squeak(synth, { from: 260, to: 620, after: 0.16, length: 0.24, loud: 0.2 })
  },
  slaps(synth: Synth) {
    flap(synth, { pitch: 760, length: 0.1, loud: 0.9 })
    knock(synth, { pitch: 140, loud: 0.8 })
    grumble(synth, 190, 70, { after: 0.12, length: 0.7, loud: 0.36 })
    bell(later(synth, 0.06), { pitch: 880, length: 0.5, loud: 0.16 })
  },
  reels(synth: Synth) {
    rattle(synth, 9, 0.6, 210)
    creak(synth, { from: 70, to: 130, length: 0.5, loud: 0.6 })
  },
  worn(synth: Synth) {
    breath(synth, { from: 800, to: 260, attack: 0.1, length: 0.7, loud: 0.4 })
  },
  /** A long piece of cloth that is pulled out of somebody's hand, or with it. */
  pulls(synth: Synth) {
    flap(synth, { pitch: 340, length: 0.16, loud: 0.6 })
    flap(synth, { pitch: 620, after: 0.12, length: 0.22, loud: 0.5 })
    boing(synth, { from: 180, to: 520, length: 0.3, loud: 0.34, rate: 22 })
  },
  throws: (synth: Synth) =>
    boing(synth, { from: 130, to: 440, length: 0.34, loud: 0.5, rate: 18 }),
} satisfies Record<string, (synth: Synth) => void>

/** Three hundred years of furniture, with a voice of its own in it. */
export const tallboyar: Partial<FoeVoice> = {
  idle(synth, { beat, attack }) {
    if (attack === "wake" && beat === 1) WINDUPS.wake(synth)
  },
  windup: (synth, attack) =>
    WINDUPS[isAttack(attack) ? attack : "shuts"](synth),
  strike: (synth, attack) =>
    STRIKES[isAttack(attack) ? attack : "shuts"](synth),
  rest(synth, { attack }) {
    if (attack === "gasps") grumble(synth, 150, 60, { length: 0.9, loud: 0.34 })
  },
  hit(synth) {
    knock(synth, { pitch: vary(300, 0.1), loud: 0.5 })
    bell(synth, { pitch: vary(1180, 0.03), length: 0.12, loud: 0.1 })
  },
  clang: (synth) => bar(synth, { pitch: 520, length: 0.09, loud: 0.3 }),
  fell(synth) {
    // Ah. Ah! And out it comes: three hundred years of dust, and all that lay in it.
    const sneeze = 44 / STEPS_PER_SECOND
    breath(synth, { from: 400, to: 1100, attack: 0.16, length: 0.1, loud: 0.3 })
    breath(synth, {
      from: 420,
      to: 1900,
      after: 0.36,
      attack: 0.3,
      length: 0.08,
      loud: 0.5,
    })
    grumble(synth, 110, 230, { after: 0.36, length: 0.34, loud: 0.3 })
    breath(synth, {
      from: 3200,
      to: 300,
      after: sneeze,
      length: 0.5,
      loud: 0.9,
    })
    grumble(synth, 260, 60, { after: sneeze, length: 0.4, loud: 0.5 })
    rattle(later(synth, sneeze + 0.1), 9, 0.6, 320)
    // He sighs, for the first time in all that while with nothing left to hold in.
    grumble(synth, 120, 48, { after: sneeze + 0.9, length: 1.4, loud: 0.36 })
  },
}
