import { bar, noise, type Synth, tone } from "../synth"

/*
 * What is heard of every common foe that winds up, before its own voice says which it is:
 * two short strokes on a small bar, the second higher. Like the red sign that comes with
 * it, it is the same for all, and nothing else sounds so.
 */

const LOW = 1175
const HIGH = 1760
const APART = 0.075

export const ringAlarm = (synth: Synth) => {
  bar(synth, { pitch: LOW, length: 0.07, loud: 0.3 })
  bar(synth, { pitch: HIGH, length: 0.13, loud: 0.36, after: APART })
}

/** Blows won't stop it until it has struck: a lid rattles, and a kettle whistles. */
export const boilOver = (synth: Synth) => {
  for (const after of [0, 0.06, 0.12])
    bar(synth, { pitch: 620 + after * 900, length: 0.05, loud: 0.26, after })
  const hiss = { after: 0.1, attack: 0.05, hold: 0.25, length: 0.35 }
  noise(synth, { from: 3600, to: 5200, q: 0.8, loud: 0.2, ...hiss })
  const wobble = { rate: 21, depth: 24 }
  tone(synth, { from: 880, to: 1480, loud: 0.15, wobble, ...hiss })
}

/** A blow on one of those: iron, which stays where it is. */
export const standsFast = (synth: Synth) => {
  bar(synth, { pitch: 520, length: 0.14, loud: 0.3 })
  bar(synth, { pitch: 1390, length: 0.08, loud: 0.14 })
}
