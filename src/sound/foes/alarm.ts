import { bar, type Synth } from "../synth"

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
