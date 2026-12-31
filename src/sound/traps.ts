import type { TrapName } from "@/src/sim/traps"
import type { TrapAct } from "@/src/sim/traps/trap"
import { glow, tinkle } from "./glass"
import { pitchOf } from "./scale"
import { bell, later, noise, type Synth, tone, vary } from "./synth"

/*
 * The traps in plain voices, until each has one of its own. The wind-up of each can
 * already be told from the others, as it is what one has to know them by.
 */

/** What a wind-up is made of: so many knocks, that rise from one pitch to another. */
type Warning = Readonly<{
  from: number
  to: number
  knocks: number
  seconds: number
  isBell?: boolean
}>

const WARNINGS: Readonly<Record<TrapName, Warning>> = {
  choir: { from: 523.25, to: 783.99, knocks: 7, seconds: 0.8, isBell: true },
  lens: { from: 900, to: 2100, knocks: 9, seconds: 0.8 },
  overboil: { from: 130, to: 260, knocks: 9, seconds: 1.4 },
  proofreader: { from: 1500, to: 1900, knocks: 6, seconds: 0.8 },
  quarterhand: { from: 640, to: 640, knocks: 4, seconds: 0.8 },
  rug: { from: 170, to: 330, knocks: 6, seconds: 0.8 },
  snapfolio: { from: 240, to: 520, knocks: 5, seconds: 0.65 },
  toaster: { from: 1150, to: 1150, knocks: 8, seconds: 1 },
  tolledfloor: { from: 440, to: 440, knocks: 4, seconds: 0.95, isBell: true },
  tomes: { from: 210, to: 150, knocks: 4, seconds: 0.65 },
}

/** Below this a knock would be lost under the low strings. */
const DEEP = 350

const warn = (synth: Synth, trap: TrapName) => {
  const { from, to, knocks, seconds, isBell } = WARNINGS[trap]
  for (let i = 0; i < knocks; i += 1) {
    const part = i / knocks
    const pitch = vary(from * (to / from) ** part, 0.02)
    const after = part * seconds
    const loud = 0.12 + 0.1 * part
    if (isBell) bell(synth, { pitch, after, length: 0.35, loud })
    else {
      const knock = { after, length: 0.07, loud }
      tone(synth, { type: "triangle", from: pitch, to: pitch * 0.8, ...knock })
      if (pitch > DEEP) continue
      // The music of a fight is thick down there, so it also knocks above it.
      const above = { ...knock, length: 0.09, loud: loud * 1.6 }
      tone(synth, {
        type: "triangle",
        from: pitch * 4,
        to: pitch * 3,
        ...above,
      })
    }
  }
}

export const soundOfTrap = (synth: Synth, trap: TrapName, act: TrapAct) => {
  switch (act) {
    case "windup":
      warn(synth, trap)
      break
    case "strike":
      tone(synth, { from: vary(190, 0.08), to: 60, length: 0.2, loud: 0.42 })
      noise(synth, { from: 1900, to: 400, q: 0.7, length: 0.2, loud: 0.3 })
      break
    case "blow":
      bell(synth, { pitch: vary(420, 0.06), length: 0.4, loud: 0.26 })
      break
    case "right":
      bell(synth, { pitch: pitchOf("A5"), length: 1.1, loud: 0.24 })
      glow(synth, pitchOf("E5"), 0.12)
      break
    case "prize":
      tinkle(synth, 5, 0.07)
      break
    case "solved":
      ;["D5", "F5", "A5", "D6"].forEach((note, i) => {
        const pitch = pitchOf(note)
        bell(later(synth, i * 0.11), { pitch, length: 1.4, loud: 0.2 })
      })
      break
    case "woke":
      for (const after of [0, 0.35, 0.7]) {
        bell(synth, { pitch: 196, after, length: 0.9, loud: 0.4, bent: 0.04 })
      }
      break
    case "idle":
    case "rest":
      break
  }
}
