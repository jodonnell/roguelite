import { bar, type Synth } from "../synth"

/*
 * What is heard of every common foe that winds up, before its own voice says which it is:
 * two short strokes on a small bar, the second higher. It is the same for all, and
 * soft: it only says where to look.
 */

const LOW = 1175
const HIGH = 1760
const APART = 0.075

export const ringAlarm = (synth: Synth) => {
  bar(synth, { pitch: LOW, length: 0.07, loud: 0.1 })
  bar(synth, { pitch: HIGH, length: 0.13, loud: 0.12, after: APART })
}

/** A blow on one that no blow stops any more: iron, which stays where it is. */
export const standsFast = (synth: Synth) => {
  bar(synth, { pitch: 520, length: 0.14, loud: 0.3 })
  bar(synth, { pitch: 1390, length: 0.08, loud: 0.14 })
}
