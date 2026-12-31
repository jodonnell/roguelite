/*
 * The wood that a string sings through. It answers strongly to some pitches and hardly
 * to those next to them. As a vibrato goes to and fro over these, each overtone gets
 * louder and softer at a time of its own: that is what makes a string sound alive.
 */

type Tone = readonly [hertz: number, loud: number, sharp: number]
export type Body = Readonly<{
  /** The few that all bodies of a kind have in common. */
  known: readonly Tone[]
  /** From here on they are many, and no two bodies have the same. */
  manyFrom: number
  apart: number
  /** Where the bridge itself swings, and lets most through. */
  hill: number
}>

export const VIOLIN: Body = {
  known: [
    [278, 1, 16],
    [405, 0.35, 30],
    [462, 1.15, 34],
    [548, 1, 34],
    [702, 0.75, 28],
  ],
  manyFrom: 800,
  apart: 78,
  hill: 2500,
}
export const VIOLA: Body = {
  known: [
    [222, 1, 15],
    [330, 0.4, 28],
    [372, 1.1, 30],
    [445, 1, 30],
    [590, 0.8, 26],
  ],
  manyFrom: 660,
  apart: 62,
  hill: 1900,
}
export const CELLO: Body = {
  known: [
    [62, 0.35, 5],
    [98, 1.1, 12],
    [146, 0.6, 14],
    [176, 1.1, 22],
    [226, 1.1, 24],
    [302, 0.8, 24],
    [390, 0.75, 24],
  ],
  manyFrom: 440,
  apart: 36,
  hill: 1050,
}

const SECONDS = 0.22
/** After so many times the time in which it fades to a third, nobody hears a tone. */
const QUIET = 9

/** What is heard of one tap on the bridge. */
export const tapOn = (
  { known, manyFrom, apart, hill }: Body,
  sampleRate: number,
  random: () => number,
): Float32Array<ArrayBuffer> => {
  const tones: Tone[] = known.map(([hertz, loud, sharp]) => [
    hertz * (1 + (random() - 0.5) * 0.05),
    loud * (0.8 + random() * 0.4),
    sharp,
  ])
  for (let hertz = manyFrom; hertz < 11000;) {
    const off = Math.log2(hertz / hill)
    const onHill = 0.42 * Math.exp(-((off / 0.55) ** 2))
    const slope = hertz > hill ? 0.62 * 2 ** (-1.25 * off) : 0.62
    const loud = (onHill + slope) * (0.4 + random() * 0.8)
    tones.push([hertz, loud, 24 + random() * 22])
    hertz += apart * (1 + hertz / 5000) * (0.5 + random())
  }
  const tap = new Float32Array(Math.ceil(SECONDS * sampleRate))
  for (const [hertz, loud, sharp] of tones) {
    const turn = (2 * Math.PI * hertz) / sampleRate
    const fade = Math.exp((-Math.PI * hertz) / sharp / sampleRate)
    // The sharper it answers, the longer: so all are as loud as they say.
    const size = ((random() < 0.5 ? -1 : 1) * loud * turn) / sharp
    const start = random() * 0.8
    // Each step follows from the two before it, as a sine for each would take long.
    const next = 2 * fade * Math.cos(turn)
    const less = fade * fade
    let last = (size * Math.sin(start - turn)) / fade
    let now = size * Math.sin(start)
    const end = Math.min(tap.length, Math.ceil(QUIET / -Math.log(fade)))
    for (let i = 0; i < end; i += 1) {
      tap[i] += now
      const then = next * now - less * last
      last = now
      now = then
    }
  }
  return tap
}
