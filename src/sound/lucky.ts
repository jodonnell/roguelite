import type { GameEvent } from "@/src/sim/events"
import { isInLeap } from "@/src/sim/lucky/follow"
import { luckyHere } from "@/src/sim/lucky/lucky"
import type { Run } from "@/src/sim/state"
import { coin } from "./foes/vespergilt"
import {
  breath,
  chime,
  flap,
  gulp,
  jingle,
  mumble,
  pop,
  squeak,
} from "./materials"
import { rising } from "./scale"
import { later, noise, type Synth, tone, vary } from "./synth"

/*
 * The lucky one: small quick feet, a purse that jingles with each of them, and a voice
 * that is too high for what it says.
 */

type What = Extract<GameEvent, { type: "lucky" }>["what"]

/** How many steps go by from one foot to the next: those of a large one are slower. */
const APART = [7, 11] as const
const LARGE = 130

/** Tells in which steps a foot comes down, how large it is, and whether it lost coins. */
export const createFeet = () => {
  let wait = 0
  let had = 0
  return (run: Run): { x: number; heft: number; drops: boolean } | null => {
    const lucky = luckyHere(run)
    if (!lucky || run.freeze > 0 || run.ending) return null
    const { foe, mood, downSteps, waitSteps, gold } = lucky
    const isOnItsWay = mood === "flees" && downSteps === 0 && waitSteps === 0
    wait -= 1
    if (!isOnItsWay || isInLeap(lucky) || wait > 0) return null
    const heft = Math.min(1, foe.width / LARGE)
    const [quick, slow] = APART
    wait = Math.round(quick + (slow - quick) * heft)
    const drops = gold < had
    had = gold
    return { x: foe.x, heft, drops }
  }
}

export const playFoot = (synth: Synth, heft: number, drops: boolean) => {
  const from = vary(900 - heft * 460, 0.12)
  noise(synth, { from, to: from * 0.6, q: 1.1, length: 0.035, loud: 0.16 })
  tone(synth, { from: from * 0.42, to: from * 0.25, length: 0.04, loud: 0.1 })
  coin(synth, 0.02, 0.02, 1760)
  if (drops) jingle(synth, 3, 0.09)
}

const gasp = (synth: Synth, pitch: number) => {
  breath(synth, { from: 700, to: 2600, attack: 0.16, length: 0.07, loud: 0.5 })
  squeak(synth, {
    from: pitch,
    to: pitch * 1.7,
    after: 0.06,
    attack: 0.1,
    length: 0.12,
    loud: 0.2,
  })
}

const VOICE = 330

const SOUNDS: Readonly<Record<What, (synth: Synth) => void>> = {
  struts: (synth) =>
    mumble(synth, { pitch: VOICE * 0.8, syllables: 5, loud: 0.14, bends: 1.1 }),
  gasps(synth) {
    gasp(synth, VOICE * 1.5)
    mumble(synth, { pitch: VOICE * 1.5, syllables: 3, loud: 0.15, after: 0.42 })
  },
  again(synth) {
    gasp(synth, VOICE * 1.3)
    mumble(synth, { pitch: VOICE * 1.2, syllables: 4, loud: 0.15, after: 0.4 })
  },
  runs(synth) {
    // Its feet are faster than it is.
    for (let i = 0; i < 6; i += 1)
      flap(synth, { pitch: 1100 + i * 90, after: i * 0.045, loud: 0.16 })
    squeak(synth, { from: 600, to: 980, after: 0.26, loud: 0.13 })
  },
  stumbles(synth) {
    squeak(synth, { from: 900, to: 420, length: 0.16, loud: 0.16 })
    noise(later(synth, 0.14), { from: 420, to: 160, length: 0.12, loud: 0.4 })
    jingle(later(synth, 0.16), 6, 0.11, 0.06)
  },
  ouch(synth) {
    mumble(synth, { pitch: VOICE * 1.6, syllables: 2, loud: 0.15, bends: 0.7 })
    jingle(later(synth, 0.05), 4, 0.1)
  },
  waits: (synth) =>
    mumble(synth, { pitch: VOICE, syllables: 2, loud: 0.1, bends: 1.3 }),
  /** From the next room: far, but one can tell that it is a purse. */
  shouts(synth) {
    mumble(synth, { pitch: VOICE, syllables: 4, loud: 0.1, cutoff: 700 })
    jingle(later(synth, 0.45), 5, 0.06, 0.07)
  },
  cornered(synth) {
    for (const after of [0, 0.34, 0.68])
      breath(synth, { from: 1400, to: 600, after, loud: 0.3 - after * 0.15 })
    gulp(synth, { from: 300, to: 130, after: 0.95, loud: 0.2 })
  },
  blind(synth) {
    pop(synth, { pitch: 190, loud: 0.3 })
    mumble(synth, {
      pitch: VOICE * 0.9,
      syllables: 4,
      loud: 0.13,
      after: 0.12,
      cutoff: 520,
    })
  },
  triumphs(synth) {
    mumble(synth, { pitch: VOICE * 1.1, syllables: 6, loud: 0.15, bends: 1.2 })
    jingle(later(synth, 0.5), 5, 0.08)
  },
  /** All the coins at once, and then the hat, which is small and warm. */
  beaten(synth) {
    squeak(synth, { from: 1200, to: 300, length: 0.3, loud: 0.16 })
    jingle(later(synth, 0.06), 20, 0.13, 0.035)
    for (let i = 0; i < 4; i += 1)
      chime(later(synth, 0.75 + i * 0.13), rising(4 + i), 0.13, 0.9)
  },
}

export const playLucky = (synth: Synth, what: What) => SOUNDS[what](synth)
